const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const router = express.Router();


// REGISTER PAGE
router.get("/register", (req, res) => {
    res.render("register");
});


// REGISTER USER
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.send("User already exists");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save();

        res.redirect("/login");

    } catch (error) {
        console.error(error);
        res.status(500).send("Registration failed");
    }
});


// LOGIN PAGE
router.get("/login", (req, res) => {
    res.render("login");
});


// LOGIN USER
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.send("Invalid email or password");
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.send("Invalid email or password");
        }

        // Store user information in the session
        req.session.userId = user._id;
        req.session.userName = user.name;

        res.redirect("/");

    } catch (error) {
        console.error(error);
        res.status(500).send("Login failed");
    }
});

router.get("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error(error);
            return res.status(500).send("Logout failed");
        }

        res.redirect("/login");
    });
});

module.exports = router;