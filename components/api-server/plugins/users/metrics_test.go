package users

import (
	"context"
	"errors"
	"strings"
	"testing"

	dto "github.com/prometheus/client_model/go"
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/testutil"
)

type stubUserDao struct {
	count int64
	err   error
}

func (s *stubUserDao) Get(context.Context, string) (*User, error) {
	return nil, errors.New("not implemented")
}

func (s *stubUserDao) GetByUsername(context.Context, string) (*User, error) {
	return nil, errors.New("not implemented")
}

func (s *stubUserDao) Create(context.Context, *User) (*User, error) {
	return nil, errors.New("not implemented")
}

func (s *stubUserDao) Replace(context.Context, *User) (*User, error) {
	return nil, errors.New("not implemented")
}

func (s *stubUserDao) Delete(context.Context, string) error {
	return errors.New("not implemented")
}

func (s *stubUserDao) Upsert(context.Context, *User) (*User, error) {
	return nil, errors.New("not implemented")
}

func (s *stubUserDao) FindByIDs(context.Context, []string) (UserList, error) {
	return nil, errors.New("not implemented")
}

func (s *stubUserDao) All(context.Context) (UserList, error) {
	return nil, errors.New("not implemented")
}

func (s *stubUserDao) Count(_ context.Context) (int64, error) {
	if s.err != nil {
		return 0, s.err
	}
	return s.count, nil
}

func TestUserCollectorReportsRegisteredTotal(t *testing.T) {
	collector := newUserCollector(&stubUserDao{count: 12})

	err := testutil.CollectAndCompare(collector, strings.NewReader(`
# HELP hypershell_users_registered_total Number of registered users auto-provisioned in HyperShell.
# TYPE hypershell_users_registered_total gauge
hypershell_users_registered_total 12
`))
	if err != nil {
		t.Fatalf("collect registered user total: %v", err)
	}
}

func TestUserCollectorReportsZeroWhenEmpty(t *testing.T) {
	collector := newUserCollector(&stubUserDao{count: 0})

	err := testutil.CollectAndCompare(collector, strings.NewReader(`
# HELP hypershell_users_registered_total Number of registered users auto-provisioned in HyperShell.
# TYPE hypershell_users_registered_total gauge
hypershell_users_registered_total 0
`))
	if err != nil {
		t.Fatalf("collect zero registered user total: %v", err)
	}
}

func TestUserCollectorSurfacesDatabaseErrors(t *testing.T) {
	collector := newUserCollector(&stubUserDao{err: errors.New("database unavailable")})
	ch := make(chan prometheus.Metric, 1)
	collector.Collect(ch)
	close(ch)

	metric, ok := <-ch
	if !ok {
		t.Fatal("expected one metric sample")
	}
	pb := &dto.Metric{}
	if err := metric.Write(pb); err == nil {
		t.Fatal("expected scrape error metric write to fail")
	}
}
