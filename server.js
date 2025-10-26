const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const nodemailer = require("nodemailer");

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Serve login page first
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Handle login
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "12345") {
    res.sendFile(path.join(__dirname, "public", "contact.html"));
  } else {
    res.status(401).send("<h3>❌ Invalid credentials. <a href='/'>Try again</a></h3>");
  }
});

// Handle email sending
app.post("/send", async (req, res) => {
  const { senderEmail, senderPassword, receiverEmail, subject, message } = req.body;

  // Validation
  if (!senderEmail || !senderPassword || !receiverEmail || !subject || !message) {
    return res.status(400).send("<h3>⚠️ All fields are required. <a href='/contact.html'>Go back</a></h3>");
  }

  try {
    // Create transporter
    let transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: senderEmail,
        pass: senderPassword,
      },
    });

    // Mail options
    let mailOptions = {
      from: senderEmail,
      to: receiverEmail,
      subject: subject,
      text: message,
    };

    // Send email
    let info = await transporter.sendMail(mailOptions);
    console.log("Email sent: " + info.response);

    res.send(`
      <div style="font-family:Arial; text-align:center; margin-top:50px;">
        <h2>✅ Email Sent Successfully!</h2>
        <p><b>From:</b> ${senderEmail}</p>
        <p><b>To:</b> ${receiverEmail}</p>
        <a href='/contact.html'>🔙 Send Another</a>
      </div>
    `);
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).send(`<h3>❌ Failed to send email. Check your credentials or enable App Passwords. <a href='/contact.html'>Try again</a></h3>`);
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
