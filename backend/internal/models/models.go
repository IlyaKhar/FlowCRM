package models

import (
	"time"

	"github.com/google/uuid"
)

// Profile — профиль пользователя (auth.users)
type Profile struct {
	ID        uuid.UUID `json:"id" gorm:"type:uuid;primaryKey"`
	FullName  string    `json:"full_name"`
	AvatarURL *string   `json:"avatar_url"`
	Company   *string   `json:"company"`
	CreatedAt time.Time `json:"created_at"`
}

func (Profile) TableName() string { return "profiles" }

// Client — клиент CRM
type Client struct {
	ID        uuid.UUID `json:"id" gorm:"type:uuid;primaryKey;default:gen_random_uuid()"`
	UserID    uuid.UUID `json:"user_id" gorm:"type:uuid;not null;index"`
	Name      string    `json:"name"`
	Email     *string   `json:"email"`
	Phone     *string   `json:"phone"`
	Company   *string   `json:"company"`
	CreatedAt time.Time `json:"created_at"`
}

func (Client) TableName() string { return "clients" }

// Lead — сделка / лид
type Lead struct {
	ID        uuid.UUID  `json:"id" gorm:"type:uuid;primaryKey;default:gen_random_uuid()"`
	UserID    uuid.UUID  `json:"user_id" gorm:"type:uuid;not null;index"`
	ClientID  *uuid.UUID `json:"client_id" gorm:"type:uuid"`
	Title     string     `json:"title"`
	Status    string     `json:"status"`
	Amount    float64    `json:"amount" gorm:"type:numeric(12,2)"`
	Progress  int        `json:"progress"`
	Priority  string     `json:"priority"`
	CreatedAt time.Time  `json:"created_at"`
}

func (Lead) TableName() string { return "leads" }

// Task — задача
type Task struct {
	ID        uuid.UUID  `json:"id" gorm:"type:uuid;primaryKey;default:gen_random_uuid()"`
	UserID    uuid.UUID  `json:"user_id" gorm:"type:uuid;not null;index"`
	LeadID    *uuid.UUID `json:"lead_id" gorm:"type:uuid"`
	Title     string     `json:"title"`
	Completed bool       `json:"completed"`
	DueDate   *time.Time `json:"due_date" gorm:"type:date"`
	CreatedAt time.Time  `json:"created_at"`
}

func (Task) TableName() string { return "tasks" }

// Activity — событие в ленте
type Activity struct {
	ID           uuid.UUID `json:"id" gorm:"type:uuid;primaryKey;default:gen_random_uuid()"`
	UserID       uuid.UUID `json:"user_id" gorm:"type:uuid;not null;index"`
	ActivityType string    `json:"activity_type" gorm:"column:activity_type"`
	Message      string    `json:"message"`
	CreatedAt    time.Time `json:"created_at"`
}

func (Activity) TableName() string { return "activities" }
