const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

// 1. Lấy chìa khóa trước
dotenv.config(); 
require('./services/tokenService').getJwtSecret();

// 2. Sau đó mới mở cửa (kết nối db)
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const shippingRoutes = require('./routes/shippingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const couponRoutes = require('./routes/couponRoutes');
const historyRoutes = require('./routes/historyRoutes');
const authorRoutes = require('./routes/authorRoutes');
const learningMetadataRoutes = require('./routes/learningMetadataRoutes');
const learningProfileRoutes = require('./routes/learningProfileRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();

app.use(cors());
app.use(express.json()); // Dòng cũ
app.use(express.urlencoded({ extended: true }));

app.use('/api', authRoutes);
app.use('/api', bookRoutes);
app.use('/api', categoryRoutes);
app.use('/api', cartRoutes);
app.use('/api', orderRoutes);
app.use('/api', userRoutes);
app.use('/api', reviewRoutes);
app.use('/api', wishlistRoutes);
app.use('/api', shippingRoutes);
app.use('/api', paymentRoutes);
app.use('/api', couponRoutes);
app.use('/api', historyRoutes);
app.use('/api', authorRoutes);
app.use('/api', learningMetadataRoutes);
app.use('/api', learningProfileRoutes);
app.use('/api', recommendationRoutes);
app.use('/api', analyticsRoutes);

const port = process.env.PORT || 3001;


app.get("/", (req, res) => {
    return res.send("Hello World! sdaasdas");
})

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
