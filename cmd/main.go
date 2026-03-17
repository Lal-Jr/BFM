package main

import (
	"log"
	"os"

	"bfm/internal/db"
	"bfm/internal/routes"

	"github.com/joho/godotenv"
)

func main() {
	// Environment variable loading
	if err := godotenv.Load(); err != nil {
		log.Println("INFO: No .env file found or failed to load. Will use system environment variables.")
	}

	// Setup standard logger
	log.SetFlags(log.LstdFlags | log.Lshortfile)

	// Initialize Database Configuration
	dbConn := db.InitDB()
	if dbConn != nil {
		defer dbConn.Close()
	}

	// Initialize the router
	r := routes.SetupRouter(dbConn)

	// Determine port
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Starting BFM (Buy Filter Machine) backend on port %s\n", port)
	
	// Start the server
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Server interrupted: %v", err)
	}
}
