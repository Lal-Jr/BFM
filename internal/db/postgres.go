package db

import (
	"database/sql"
	"log"
	"os"

	_ "github.com/lib/pq"
)

// InitDB initializes the database connection and creates necessary tables if they don't exist.
func InitDB() *sql.DB {
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		log.Println("WARNING: DATABASE_URL is not set. Database persistence will be disabled.")
		return nil
	}

	db, err := sql.Open("postgres", dbURL)
	if err != nil {
		log.Fatalf("Failed to open database connection: %v\n", err)
	}

	err = db.Ping()
	if err != nil {
		log.Fatalf("Failed to ping database: %v\n", err)
	}

	log.Println("Successfully connected to the PostgreSQL database.")

	createTables(db)

	return db
}

func createTables(db *sql.DB) {
	query := `
	CREATE TABLE IF NOT EXISTS decisions (
		id UUID PRIMARY KEY,
		impulse TEXT NOT NULL,
		category VARCHAR(255) NOT NULL,
		decision_score INT NOT NULL,
		recommendation VARCHAR(255) NOT NULL,
		status VARCHAR(50) DEFAULT 'completed',
		reconsider_after TIMESTAMP WITH TIME ZONE,
		impulse_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
		created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_decisions_created_at ON decisions(created_at);
	CREATE INDEX IF NOT EXISTS idx_decisions_category ON decisions(category);
	CREATE INDEX IF NOT EXISTS idx_decisions_status ON decisions(status);
	`

	_, err := db.Exec(query)
	if err != nil {
		log.Fatalf("Failed to create tables or indexes: %v\n", err)
	}

	log.Println("Database schema and indexes checked/created successfully.")
}
