const db = require('../config/db');

exports.getAllCategories = async (req, res) => {
    try {
        // Yêu cầu: Lấy tất cả cột của Category (C.*) và cột ParentCategoryID của bảng phụ (S)
        const sql = `
            SELECT C.*, S.ParentCategoryID
            FROM Category C
            LEFT JOIN CategoryHasSub S ON C.Category_ID = S.SubCategoryID
        `;
        
        const [categories] = await db.query(sql);
        res.status(200).json(buildCategoryTree(categories));

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Lỗi server" });
    }
};

// Hàm phụ trợ: Biến danh sách phẳng thành cây
const buildCategoryTree = (categories) => {
    const categoryMap = {};
    const roots = [];

    // Bước 1: Tạo bản đồ (Map) để tra cứu nhanh và thêm mảng 'children' rỗng cho mỗi mục
    categories.forEach(category => {
        category.children = []; // Chuẩn bị sẵn chỗ để chứa con
        categoryMap[category.Category_ID] = category;
    });

    // Bước 2: Sắp xếp vào cây
    categories.forEach(category => {
        // Kiểm tra: Nếu đây là danh mục gốc (Cấp 1)
        if (category.ParentCategoryID === null) { 
            roots.push(category);
        } else {
            // Nếu có cha, thì tìm cha nó và xin gia nhập vào mảng 'children'
            const parent = categoryMap[category.ParentCategoryID];
            if (parent) {
                parent.children.push(category);
            }
        }
    });

    return roots;
};

exports.createCategory = async (req, res) => {
    // Lấy thông tin từ req.body (Chú ý: phải khớp với tên trong form/client)
    const { name, description, level } = req.body; 

    // 1. Kiểm tra dữ liệu bắt buộc (Name và Level)
    if (!name || !level) {
        return res.status(400).json({ error: "Name và Level là các trường bắt buộc." });
    }

    try {
        // 2. Chuẩn bị câu lệnh INSERT
        const sql = "INSERT INTO Category (Name, Description, Level) VALUES (?, ?, ?)";
        const values = [name, description, parseInt(level)]; // Level cần là số nguyên

        await db.query(sql, values);

        res.status(201).json({ message: "Tạo danh mục thành công!" });

    } catch (error) {
        console.error('Error creating category:', error);
        // Xử lý lỗi trùng tên danh mục (UNIQUE KEY error)
        if (error.errno === 1062) { 
             return res.status(409).json({ error: "Tên danh mục này đã tồn tại." });
        }
        res.status(500).json({ error: 'Lỗi server nội bộ khi tạo danh mục.' });
    }
};

exports.deleteCategory = async (req, res) => {
    const categoryId = req.params.id; // Lấy ID danh mục từ đường dẫn (:id)

    try {
        // 1. Thực hiện lệnh DELETE
        const sql = "DELETE FROM Category WHERE Category_ID = ?";
        const [result] = await db.query(sql, [categoryId]);

        // 2. Kiểm tra xem có dòng nào bị ảnh hưởng không
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Không tìm thấy Danh mục để xóa." });
        }

        res.status(200).json({ message: "Xóa danh mục thành công!" });

    } catch (error) {
        console.error('Error deleting category:', error);
        
        // 3. Xử lý lỗi FOREIGN KEY CONSTRAINT (Error 1451)
        if (error.errno === 1451) {
            return res.status(400).json({ 
                error: "Không thể xóa danh mục này. Vẫn còn sách hoặc danh mục con đang liên kết đến nó." 
            });
        }
        res.status(500).json({ error: 'Lỗi server nội bộ khi xóa danh mục.' });
    }
};

exports.getOneCategory = async (req, res) => {
    const categoryId = req.params.id; // Lấy ID danh mục từ đường dẫn

    try {
        // 1. Viết SQL JOIN để lấy thông tin chi tiết và mối quan hệ cha-con
        const sql = `
            SELECT C.*, S.ParentCategoryID
            FROM Category C
            LEFT JOIN CategoryHasSub S ON C.Category_ID = S.SubCategoryID
            WHERE C.Category_ID = ?
        `;

        const [category] = await db.query(sql, [categoryId]);

        if (category.length === 0) {
            return res.status(404).json({ error: "Không tìm thấy danh mục." });
        }
        
        // 2. Trả về kết quả (thông tin chi tiết + ID của cha nó)
        res.status(200).json(category[0]);

    } catch (error) {
        console.error('Error fetching category detail:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn chi tiết danh mục.' });
    }
};

exports.updateCategory = async (req, res) => {
    // 1. Lấy ID danh mục từ req.params
    const categoryId = req.params.id; 
    
    // 2. Lấy dữ liệu cần cập nhật từ req.body
    const { name, description, level } = req.body; 

    // 3. Viết SQL UPDATE và xử lý lỗi
    try {
        // [CÂU LỆNH SQL CỦA BẠN]
        const sql = `
            UPDATE Category
            SET Name = ?, Description = ?, Level = ?
            WHERE Category_ID = ?
        `;
        const values = [name, description, level, categoryId];

        const [result] = await db.query(sql, values);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Không tìm thấy danh mục để cập nhật." });
        }

        res.status(200).json({ message: "Cập nhật danh mục thành công!" });

    } catch (error) {
        console.error('Error updating category:', error);
        // Xử lý lỗi trùng tên (ví dụ: đổi tên thành danh mục đã tồn tại)
        if (error.errno === 1062) {
             return res.status(409).json({ error: "Tên danh mục này đã tồn tại." });
        }
        res.status(500).json({ error: 'Lỗi server nội bộ khi cập nhật danh mục.' });
    }
};