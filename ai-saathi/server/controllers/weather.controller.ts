import { Request, Response } from 'express';

// Mocked for demonstration since real weather APIs require keys.
export const getWeather = async (req: Request, res: Response, next: any): Promise<void> => {
  try {
    const { district, state } = req.query;

    const weatherData = {
      location: `${district || 'Unknown'}, ${state || 'Unknown'}`,
      temperature: 28,
      condition: "Partly Cloudy",
      humidity: 65,
      rainfallPrediction: "No rain expected for next 3 days",
      forecast: [
        { day: "Today", temp: 28, condition: "Partly Cloudy" },
        { day: "Tomorrow", temp: 29, condition: "Sunny" },
        { day: "Day 3", temp: 27, condition: "Cloudy" }
      ]
    };

    res.json({ success: true, data: weatherData });
  } catch (error) {
    next(error);
  }
};
