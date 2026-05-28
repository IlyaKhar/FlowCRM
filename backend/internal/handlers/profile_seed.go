package handlers

import (
	"github.com/google/uuid"
	"github.com/minicrm/backend/internal/models"
	"gorm.io/gorm"
)

// ensureProfile — профиль нужен для FK; при Add user вручную триггер мог не сработать
func ensureProfile(db *gorm.DB, userID uuid.UUID) error {
	var count int64
	if err := db.Model(&models.Profile{}).Where("id = ?", userID).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}
	return db.Create(&models.Profile{ID: userID, FullName: "Пользователь"}).Error
}
