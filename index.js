require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const EMAIL = process.env.OFFICIAL_EMAIL;



const fibonacci = (n) => {
  if (n <= 0) return [];
  const res = [0, 1];
  for (let i = 2; i < n; i++) {
    res.push(res[i - 1] + res[i - 2]);
  }
  return res.slice(0, n);
};

const isPrime = (num) => {
  if (num < 2) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const hcf = (arr) => arr.reduce((a, b) => gcd(a, b));

const lcm = (arr) =>
  arr.reduce((a, b) => (a * b) / gcd(a, b));



const askAI = async (question) => {
  try {
    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/text-bison-001:generateText?key=${process.env.GEMINI_API_KEY}`;

    const response = await axios.post(url, {
      prompt: {
        text: question
      }
    });

    const text = response.data?.candidates?.[0]?.output;

    if (!text) {
      throw new Error("No text returned from AI");
    }

    // single-word response
    return text.trim().split(/\s+/)[0];

  } catch (error) {
    console.error(
      "AI ERROR:",
      error.response?.data || error.message
    );
    throw error;
  }
};




app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const key = Object.keys(body)[0];

    if (!key || Object.keys(body).length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL
      });
    }

    let data;

    switch (key) {
      case "fibonacci":
        data = fibonacci(body.fibonacci);
        break;

      case "prime":
        data = body.prime.filter(isPrime);
        break;

      case "lcm":
        data = lcm(body.lcm);
        break;

      case "hcf":
        data = hcf(body.hcf);
        break;

      case "AI":
        data = await askAI(body.AI);
        break;

      default:
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL
        });
    }

    res.json({
      is_success: true,
      official_email: EMAIL,
      data
    });

  } catch (err) {
    res.status(500).json({
      is_success: false,
      official_email: EMAIL
    });
  }
});



app.get("/health", (req, res) => {
  res.json({
    is_success: true,
    official_email: EMAIL
  });
});



app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
