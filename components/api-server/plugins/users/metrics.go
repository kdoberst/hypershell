package users

import (
	"context"
	"sync"
	"time"

	"github.com/prometheus/client_golang/prometheus"
)

const (
	metricsNamespace = "hypershell"
	metricsSubsystem = "users"
)

var userMetricsOnce sync.Once

// RegisterUserMetrics registers Prometheus gauges for registered user activity
// statistics. Safe to call multiple times.
func RegisterUserMetrics(dao UserDao) {
	userMetricsOnce.Do(func() {
		prometheus.MustRegister(newUserActivityCollector(dao))
	})
}

type userActivityCollector struct {
	dao                    UserDao
	registeredTotalDesc    *prometheus.Desc
	registered7Desc        *prometheus.Desc
	registered30Desc       *prometheus.Desc
	active7Desc            *prometheus.Desc
	active30Desc           *prometheus.Desc
	registrationDailyDesc  *prometheus.Desc
	activeDailyDesc        *prometheus.Desc
}

func newUserActivityCollector(dao UserDao) *userActivityCollector {
	return &userActivityCollector{
		dao: dao,
		registeredTotalDesc: prometheus.NewDesc(
			prometheus.BuildFQName(metricsNamespace, metricsSubsystem, "registered_total"),
			"Total registered users.",
			nil,
			nil,
		),
		registered7Desc: prometheus.NewDesc(
			prometheus.BuildFQName(metricsNamespace, metricsSubsystem, "registered_last_7_days_total"),
			"Users registered in the last 7 UTC days.",
			nil,
			nil,
		),
		registered30Desc: prometheus.NewDesc(
			prometheus.BuildFQName(metricsNamespace, metricsSubsystem, "registered_last_30_days_total"),
			"Users registered in the last 30 UTC days.",
			nil,
			nil,
		),
		active7Desc: prometheus.NewDesc(
			prometheus.BuildFQName(metricsNamespace, metricsSubsystem, "active_last_7_days_total"),
			"Distinct users with authenticated API access in the last 7 UTC days.",
			nil,
			nil,
		),
		active30Desc: prometheus.NewDesc(
			prometheus.BuildFQName(metricsNamespace, metricsSubsystem, "active_last_30_days_total"),
			"Distinct users with authenticated API access in the last 30 UTC days.",
			nil,
			nil,
		),
		registrationDailyDesc: prometheus.NewDesc(
			prometheus.BuildFQName(metricsNamespace, metricsSubsystem, "registration_daily"),
			"Daily user registrations for the last 30 UTC days.",
			[]string{"date"},
			nil,
		),
		activeDailyDesc: prometheus.NewDesc(
			prometheus.BuildFQName(metricsNamespace, metricsSubsystem, "active_daily"),
			"Daily distinct active users for the last 30 UTC days.",
			[]string{"date"},
			nil,
		),
	}
}

func (c *userActivityCollector) Describe(ch chan<- *prometheus.Desc) {
	ch <- c.registeredTotalDesc
	ch <- c.registered7Desc
	ch <- c.registered30Desc
	ch <- c.active7Desc
	ch <- c.active30Desc
	ch <- c.registrationDailyDesc
	ch <- c.activeDailyDesc
}

func (c *userActivityCollector) Collect(ch chan<- prometheus.Metric) {
	stats, err := c.dao.GetActivityStats(context.Background(), time.Now().UTC())
	if err != nil {
		ch <- prometheus.NewInvalidMetric(c.registeredTotalDesc, err)
		return
	}

	ch <- prometheus.MustNewConstMetric(c.registeredTotalDesc, prometheus.GaugeValue, float64(stats.TotalRegistered))
	ch <- prometheus.MustNewConstMetric(c.registered7Desc, prometheus.GaugeValue, float64(stats.RegisteredLast7Days))
	ch <- prometheus.MustNewConstMetric(c.registered30Desc, prometheus.GaugeValue, float64(stats.RegisteredLast30Days))
	ch <- prometheus.MustNewConstMetric(c.active7Desc, prometheus.GaugeValue, float64(stats.ActiveLast7Days))
	ch <- prometheus.MustNewConstMetric(c.active30Desc, prometheus.GaugeValue, float64(stats.ActiveLast30Days))

	for _, point := range stats.RegistrationDaily {
		ch <- prometheus.MustNewConstMetric(
			c.registrationDailyDesc,
			prometheus.GaugeValue,
			float64(point.Count),
			point.Date,
		)
	}

	for _, point := range stats.ActiveDaily {
		ch <- prometheus.MustNewConstMetric(
			c.activeDailyDesc,
			prometheus.GaugeValue,
			float64(point.Count),
			point.Date,
		)
	}
}
