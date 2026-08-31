package users

import (
	"context"
	"sync"

	"github.com/prometheus/client_golang/prometheus"
)

const (
	metricsNamespace = "hypershell"
	metricsSubsystem = "users"
)

var userMetricsOnce sync.Once

// RegisterUserMetrics registers a Prometheus gauge that reports the number of
// registered users (non-deleted rows in the users table). The gauge is refreshed
// on every scrape by querying the database. It is safe to call multiple times;
// subsequent calls are no-ops.
func RegisterUserMetrics(dao UserDao) {
	userMetricsOnce.Do(func() {
		prometheus.MustRegister(newUserCollector(dao))
	})
}

type userCollector struct {
	dao  UserDao
	desc *prometheus.Desc
}

func newUserCollector(dao UserDao) *userCollector {
	return &userCollector{
		dao: dao,
		desc: prometheus.NewDesc(
			prometheus.BuildFQName(metricsNamespace, metricsSubsystem, "registered_total"),
			"Number of registered users auto-provisioned in HyperShell.",
			nil,
			nil,
		),
	}
}

func (c *userCollector) Describe(ch chan<- *prometheus.Desc) {
	ch <- c.desc
}

func (c *userCollector) Collect(ch chan<- prometheus.Metric) {
	count, err := c.dao.Count(context.Background())
	if err != nil {
		ch <- prometheus.NewInvalidMetric(c.desc, err)
		return
	}

	ch <- prometheus.MustNewConstMetric(c.desc, prometheus.GaugeValue, float64(count))
}
