import "./globals.css";

export const metadata = {
  title: "NeuroPrep — AI Cognitive Twin for Exam Preparation",
  description: "AI-powered learning companion that tracks mastery, predicts forgetting, and optimizes your study plan for JEE, NEET, and UPSC.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
