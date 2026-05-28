package database

import (
	"fmt"
	"log"
	"strings"
	"time"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// Connect — одно соединение к Transaction pooler (не Session :5432 — там лимит 15)
func Connect(databaseURL string) (*gorm.DB, error) {
	dsn := normalizeDSN(databaseURL)

	db, err := gorm.Open(postgres.New(postgres.Config{
		DSN:                  dsn,
		PreferSimpleProtocol: true,
	}), &gorm.Config{
		Logger:      logger.Default.LogMode(logger.Warn),
		PrepareStmt: false,
	})
	if err != nil {
		return nil, fmt.Errorf("postgres: %w", err)
	}

	sqlDB, err := db.DB()
	if err != nil {
		return nil, err
	}
	// Одно соединение — иначе EMAXCONNSESSION на free Supabase
	sqlDB.SetMaxOpenConns(1)
	sqlDB.SetMaxIdleConns(1)
	sqlDB.SetConnMaxLifetime(5 * time.Minute)
	sqlDB.SetConnMaxIdleTime(1 * time.Minute)

	log.Println("подключено к Supabase (transaction pooler :6543, 1 conn)")
	return db, nil
}

func normalizeDSN(url string) string {
	// Transaction pooler :6543 — мультиплекс, нет лимита session mode
	dsn := strings.Replace(url, ":5432/", ":6543/", 1)

	if !strings.Contains(dsn, "pgbouncer=true") {
		if strings.Contains(dsn, "?") {
			dsn += "&pgbouncer=true"
		} else {
			dsn += "?pgbouncer=true"
		}
	}
	return dsn
}
