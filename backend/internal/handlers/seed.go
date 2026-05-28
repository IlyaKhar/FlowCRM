package handlers

import (
	"time"

	"github.com/google/uuid"
	"github.com/minicrm/backend/internal/models"
	"gorm.io/gorm"
)

// seedDemo — демо-данные при первом входе (аналог RPC seed_demo_data)
func seedDemo(db *gorm.DB, userID uuid.UUID) error {
	return withRetry(func() error {
		return seedDemoOnce(db, userID)
	})
}

func seedDemoOnce(db *gorm.DB, userID uuid.UUID) error {
	if err := ensureProfile(db, userID); err != nil {
		return err
	}

	var leadCount int64
	if err := db.Model(&models.Lead{}).Where("user_id = ?", userID).Count(&leadCount).Error; err != nil {
		return err
	}
	if leadCount == 0 {
		return seedFullDemo(db, userID)
	}
	return seedMissingDemo(db, userID)
}

func seedFullDemo(db *gorm.DB, userID uuid.UUID) error {
	client := models.Client{
		UserID:  userID,
		Name:    "ООО «Вектор»",
		Email:   strPtr("hello@vector.ru"),
		Phone:   strPtr("+7 900 000-00-01"),
		Company: strPtr("Вектор"),
	}
	if err := db.Create(&client).Error; err != nil {
		return err
	}

	leads := []models.Lead{
		{UserID: userID, ClientID: &client.ID, Title: "Поставка оборудования", Status: "proposal", Amount: 450000, Progress: 5, Priority: "high"},
		{UserID: userID, Title: "Подписка SaaS", Status: "contact", Amount: 89000, Progress: 3, Priority: "medium"},
		{UserID: userID, Title: "Консалтинг Q2", Status: "new", Amount: 120000, Progress: 1, Priority: "low"},
	}
	if err := db.Create(&leads).Error; err != nil {
		return err
	}

	if err := insertDemoTasks(db, userID); err != nil {
		return err
	}
	return insertDemoActivities(db, userID)
}

// seedMissingDemo — если сделки уже есть, но задач/ленты нет (ручной вход в Supabase)
func seedMissingDemo(db *gorm.DB, userID uuid.UUID) error {
	var taskCount, actCount int64
	if err := db.Model(&models.Task{}).Where("user_id = ?", userID).Count(&taskCount).Error; err != nil {
		return err
	}
	if err := db.Model(&models.Activity{}).Where("user_id = ?", userID).Count(&actCount).Error; err != nil {
		return err
	}
	if taskCount == 0 {
		if err := insertDemoTasks(db, userID); err != nil {
			return err
		}
	}
	if actCount == 0 {
		return insertDemoActivities(db, userID)
	}
	return nil
}

func insertDemoTasks(db *gorm.DB, userID uuid.UUID) error {
	tomorrow := time.Now().AddDate(0, 0, 1)
	inThreeDays := time.Now().AddDate(0, 0, 3)
	yesterday := time.Now().AddDate(0, 0, -1)

	tasks := []models.Task{
		{UserID: userID, Title: "Позвонить клиенту", Completed: false, DueDate: &tomorrow},
		{UserID: userID, Title: "Отправить КП", Completed: false, DueDate: &inThreeDays},
		{UserID: userID, Title: "Согласовать договор", Completed: true, DueDate: &yesterday},
	}
	return db.Create(&tasks).Error
}

func insertDemoActivities(db *gorm.DB, userID uuid.UUID) error {
	activities := []models.Activity{
		{UserID: userID, ActivityType: "lead", Message: "Создан лид «Поставка оборудования»"},
		{UserID: userID, ActivityType: "task", Message: "Задача «Отправить КП» добавлена"},
		{UserID: userID, ActivityType: "win", Message: "Сделка «Консалтинг Q1» закрыта успешно"},
	}
	return db.Create(&activities).Error
}

func strPtr(s string) *string { return &s }
