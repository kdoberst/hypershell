package users_test

import (
	"context"
	"sync/atomic"
	"testing"
	"time"

	. "github.com/onsi/gomega"

	"github.com/openshift-online/hypershell/components/api-server/plugins/users"
)

type countingActivityDao struct {
	upsertCalls atomic.Int32
}

func (d *countingActivityDao) UpsertDailyActivity(_ context.Context, _ string, _ time.Time) error {
	d.upsertCalls.Add(1)
	return nil
}

func (d *countingActivityDao) DailyUniqueLoginCounts(_ context.Context, _ time.Time, _ time.Time) (map[string]int64, error) {
	return nil, nil
}

func (d *countingActivityDao) CountDistinctUsersWithActivity(_ context.Context, _ time.Time, _ time.Time) (int64, error) {
	return 0, nil
}

func (d *countingActivityDao) PruneBefore(_ context.Context, _ time.Time) error {
	return nil
}

func TestUserActivityRecorderDedupsSameDayRequests(t *testing.T) {
	RegisterTestingT(t)

	dao := &countingActivityDao{}
	recorder := users.NewUserActivityRecorder(dao)
	activityTime := time.Date(2026, 9, 11, 15, 30, 0, 0, time.UTC)

	recorder.RecordDailyActivity(context.Background(), "user-1", activityTime)
	recorder.RecordDailyActivity(context.Background(), "user-1", activityTime.Add(2*time.Hour))
	recorder.RecordDailyActivity(context.Background(), "user-1", activityTime.Add(4*time.Hour))

	Expect(dao.upsertCalls.Load()).To(Equal(int32(1)))
}

func TestUserActivityRecorderRecordsAgainOnNextUtcDay(t *testing.T) {
	RegisterTestingT(t)

	dao := &countingActivityDao{}
	recorder := users.NewUserActivityRecorder(dao)

	recorder.RecordDailyActivity(
		context.Background(),
		"user-1",
		time.Date(2026, 9, 11, 23, 59, 0, 0, time.UTC),
	)
	recorder.RecordDailyActivity(
		context.Background(),
		"user-1",
		time.Date(2026, 9, 12, 0, 1, 0, 0, time.UTC),
	)

	Expect(dao.upsertCalls.Load()).To(Equal(int32(2)))
}
