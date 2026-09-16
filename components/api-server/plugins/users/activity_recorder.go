package users

import (
	"context"
	"sync"
	"time"

	"github.com/golang/glog"
)

type UserActivityRecorder interface {
	RecordDailyActivity(ctx context.Context, userID string, at time.Time)
}

type userActivityRecorder struct {
	dao UserActivityDao

	mu       sync.Mutex
	day      string
	recorded map[string]struct{}
}

var _ UserActivityRecorder = (*userActivityRecorder)(nil)

func NewUserActivityRecorder(dao UserActivityDao) UserActivityRecorder {
	return &userActivityRecorder{
		dao:      dao,
		recorded: make(map[string]struct{}),
	}
}

func (r *userActivityRecorder) RecordDailyActivity(ctx context.Context, userID string, at time.Time) {
	if userID == "" {
		return
	}

	dateLabel := utcCalendarDate(at).Format("2006-01-02")

	r.mu.Lock()
	if r.day != dateLabel {
		r.recorded = make(map[string]struct{})
		r.day = dateLabel
	}
	if _, alreadyRecorded := r.recorded[userID]; alreadyRecorded {
		r.mu.Unlock()
		return
	}
	r.recorded[userID] = struct{}{}
	r.mu.Unlock()

	if err := r.dao.UpsertDailyActivity(ctx, userID, at); err != nil {
		r.mu.Lock()
		if r.day == dateLabel {
			delete(r.recorded, userID)
		}
		r.mu.Unlock()
		glog.Warningf("user daily activity recording failed for %q: %v", userID, err)
	}
}
