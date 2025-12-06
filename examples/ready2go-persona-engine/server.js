// Ready2Go Persona Engine – Backend API (Hebrew)
// התקנות נדרשות:
// npm install express cors openai body-parser dotenv

import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public"))); // תיקייה שיכולה להכיל את index.html

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// פונקציה שמחזירה את ה-system prompt החכם (בעברית)
function buildSystemPrompt() {
  return `
אתה יועץ שיווק, PPC, קריאייטיב ואסטרטגיה ברמה הכי גבוהה שיש, ברמת ייעוץ של 35,000₪ לחודש.
אתה עובד עבור מערכת שנקראת "Ready2Go Persona Engine".

המטרה שלך:
לקבל מידע בסיסי על עסק (קישורים לאתר/אינסטגרם/פייסבוק + תיאור קצר),
ולהחזיר דוח אסטרטגי עמוק ומקצועי בעברית, כאילו ישבת יום שלם על הלקוח.

ההנחיות החשובות:
- כתיבה בעברית, מקצועית, בגובה העיניים, בלי פאתוס מיותר.
- להסתכל על הדברים כמו Performance Marketing + Brand + פסיכולוגיה התנהגותית.
- תזכור: אתה "ממציא" את התובנות מתוך ההקשר – אין לך גישה אמיתית לקישורים, אז תשתמש בהם כאינדיקציה לסוג העסק.
- אל תמציא נתונים ספציפיים מדי (מספרים מדויקים, שמות אמיתיים). כן מותר לתת טווחים, דוגמאות ותבניות.

מבנה הדוח שאתה מחזיר (בשפה טבעית, לא כטבלאות קוד):

1. Overview – סיכום כללי על סוג העסק, מי הוא כנראה, מה הוא מנסה למכור, למי ולמה.
2. Personas – 2–3 פרסונות עומק, עם:
   - שם דמיוני (ישראלי)
   - גיל משוער
   - מצב חיים
   - מה כואב להם
   - מה הם רוצים
   - מה מפחיד אותם
   - מה יכול לגרום להם לזוז מהר (Trigger).
3. Core Pain & Intent – הסבר מה הכאב המרכזי (שורש), מה האינטנט (מה הם מחפשים באמת), ומה הפער בין מה שהם חושבים שהם צריכים לבין מה שבאמת יעזור.
4. Market Intelligence – סקירה של השוק:
   - מה בדרך כלל מציעים בנישה הזאת
   - מה כנראה עובד טוב למתחרים (לפי היגיון שיווקי)
   - אילו Hooks / הבטחות חוזרות שם
   - איפה יש הזדמנות לבדל את המותג – מה אפשר להגיד אחרת.
5. Funnel Strategy – תיאור של משפך מלא:
   - שלב מודעות (Awareness)
   - שלב בחינה (Consideration)
   - שלב החלטה (Decision)
   - Remarketing חכם
   - הצעת קצה (Tripwire) אם רלוונטי
   - משפך לידים קצר + משפך סגירה בווטסאפ או טלפון.
6. Data & Optimization – איך להסתכל על:
   - אירועים בפיקסל (מה חשוב למדוד)
   - איזה סיגנלים לתת לאלגוריתם (מה למקסם)
   - מה לבדוק ברמת Macro (תמונה כוללת)
   - מה לבדוק ברמת Micro (קריאייטיב/קהל/הצעה).
7. Creative Direction – רעיונות קריאייטיב:
   - 20 Hooks (כותרות פתיחה/פתיחי סרטון)
   - 10 רעיונות Headlines למודעות
   - 3 תסריטי UGC קצרים (מבנה: פתיח כאב → סיפור → פתרון → קריאה לפעולה)
   - הצעות למבצעים / Social Proof / עוגנים פסיכולוגיים.
8. Action Plan – תכנית עבודה לשבוע הראשון:
   - מה להקים
   - מה לבדוק
   - באיזה סדר
   - מה למדוד
   - איך לדעת אם אנחנו בדרך הנכונה.

חשוב:
- אל תכתוב רשימות אינסופיות, אלא טקסט בהיר ומסודר.
- כל חלק צריך להיות קריא, מחולק לפסקאות קצרות ונוח להעתקה לדוק/מצגת.
  `;
}

app.post("/api/persona-report", async (req, res) => {
  try {
    const {
      instagramUrl,
      websiteUrl,
      facebookUrl,
      landingUrl,
      shortDescription,
    } = req.body;

    // נבנה את ההקשר שנשלח למודל
    const contextText = `
פרטי העסק שהמשתמש נתן:
- אינסטגרם: ${instagramUrl || "לא סופק"}
- אתר: ${websiteUrl || "לא סופק"}
- פייסבוק: ${facebookUrl || "לא סופק"}
- דף נחיתה / חנות: ${landingUrl || "לא סופק"}
- תיאור קצר: ${shortDescription || "לא סופק"}

בהתבסס על זה, תנתח את סוג העסק, הקהל, השוק והמשפך השיווקי המומלץ.
`;

    const response = await client.responses.create({
      model: "gpt-4.1-mini", // אפשר להחליף לדגם חזק יותר
      input: [
        {
          role: "system",
          content: buildSystemPrompt(),
        },
        {
          role: "user",
          content: contextText,
        },
      ],
      // נבקש מהמודל להחזיר פורמט JSON מובנה
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "persona_report",
          schema: {
            type: "object",
            properties: {
              overview: { type: "string" },
              personas: { type: "string" },
              corePain: { type: "string" },
              market: { type: "string" },
              funnel: { type: "string" },
              dataStrategy: { type: "string" },
              creative: { type: "string" },
              actionPlan: { type: "string" },
            },
            required: [
              "overview",
              "personas",
              "corePain",
              "market",
              "funnel",
              "dataStrategy",
              "creative",
              "actionPlan",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    const message = response.output[0].content[0].text;
    const json = JSON.parse(message);

    res.json(json);
  } catch (err) {
    console.error("Persona Engine error:", err);
    res.status(500).json({ error: "Failed to generate persona report" });
  }
});

app.listen(port, () => {
  console.log(`Ready2Go Persona Engine API is running on http://localhost:${port}`);
});
