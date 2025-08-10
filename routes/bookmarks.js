const express = require('express');
const Bookmark = require('../models/Bookmark');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;

    const bookmarks = await Bookmark.find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const total = await Bookmark.countDocuments({ user: req.user.id });
    const totalPages = Math.ceil(total / limit);

    res.render('bookmarks', { bookmarks, page, totalPages });
});

router.post('/add', authMiddleware, async (req, res) => {
    const { title, url } = req.body;
    const userId = req.user.id;

    const count = await Bookmark.countDocuments({ user: userId });
    if (count >= 5) return res.send("You can only add 5 bookmarks!");

    const newBookmark = new Bookmark({ user: userId, title, url });
    await newBookmark.save();
    res.redirect('/bookmarks');
});

router.post('/edit/:id', authMiddleware, async (req, res) => {
    await Bookmark.findByIdAndUpdate(req.params.id, { title: req.body.title, url: req.body.url });
    res.redirect('/bookmarks');
});

router.post('/delete/:id', authMiddleware, async (req, res) => {
    await Bookmark.findByIdAndDelete(req.params.id);
    res.redirect('/bookmarks');
});

router.get('/search', authMiddleware, async (req, res) => {
    const query = req.query.query;
    const bookmarks = await Bookmark.find({
        user: req.user.id,
        $or: [
            { title: { $regex: query, $options: 'i' } },
            { url: { $regex: query, $options: 'i' } }
        ]
    });

    res.render('bookmarks', { bookmarks, page: 1, totalPages: 1 });
});


module.exports = router;
