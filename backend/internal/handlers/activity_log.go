package handlers

import (
	"github.com/google/uuid"
	"github.com/minicrm/backend/internal/models"
)

// deferLogActivity — лента в фоне, не блокирует INSERT клиента/сделки
func (h *Handler) deferLogActivity(userID uuid.UUID, activityType, message string) {
	if message == "" {
		return
	}
	go func() {
		_ = withRetry(func() error {
			return h.DB.Create(&models.Activity{
				UserID:       userID,
				ActivityType: activityType,
				Message:      message,
			}).Error
		})
	}()
}
