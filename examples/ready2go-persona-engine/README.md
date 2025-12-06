# Ready2Go Persona Engine

דוגמה עצמאית להרצת ממשק עברי ליצירת דוח פרסונות ואסטרטגיה. הפרויקט כולל שרת Express שמתקשר עם OpenAI ועמוד RTL ב-HTML שמציג את הפלט.

## איך מריצים

1. התקן חבילות:

   ```bash
   cd examples/ready2go-persona-engine
   npm install
   ```

2. צור קובץ `.env` על בסיס `.env.example` והגדר את המפתח שלך:

   ```bash
   OPENAI_API_KEY=your_openai_api_key
   PORT=3000
   ```

3. הפעל את השרת:

   ```bash
   npm start
   ```

4. פתח בדפדפן: [http://localhost:3000](http://localhost:3000). הטופס ב-`index.html` יפנה אל `/api/persona-report` ויחזיר JSON שמוצג בדף.

> ⚠️ לצורך ניתוח קישורים אמיתי (אינסטגרם/פייסבוק/אתר) יש להוסיף שכבת API חוקית או scraping בהתאם לתנאי השירות; הדוגמה הנוכחית שולחת את הקישורים כטקסט בלבד לצורך הקשר.
