import os
import random

def mock_weather_fetcher(lat, lon):
    """
    Simulates fetching historical weather data from a database or external API.
    """
    print(f"DEBUG: Processing request for {lat}, {lon}")
    # In a real scenario, this would call Open-Meteo or similar
    return {
        "status": "success",
        "avg_temp": 25.5,
        "humidity": 68
    }

def get_crop_recommendation(temp, humidity):
    """
    AI-driven recommendation logic (Dummy).
    """
    crops = ["Rice", "Wheat", "Coffee", "Tea", "Sugarcane"]
    if temp > 25 and humidity > 70:
        return "Rice"
    return random.choice(crops)

if __name__ == "__main__":
    result = mock_weather_fetcher(19.07, 72.87)
    print(f"Recommended Crop: {get_crop_recommendation(result['avg_temp'], result['humidity'])}")
