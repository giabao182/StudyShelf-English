import { Button, Modal, Form, Input, InputNumber, DatePicker, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import { WrapperHeader } from './style';
import TableComponent from '../../components/TableComponent/TableComponent';
import { useSelector, useDispatch } from 'react-redux';
import { resetUser } from '../../../redux/slide/userSlide';
import axios from 'axios';
import moment from 'moment';

const AdminProduct = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [products, setProducts] = useState([]);
    const [authors, setAuthors] = useState([]); // ✅ DANH SÁCH TÁC GIẢ
    const [isLoading, setIsLoading] = useState(false);
    const [loadingCreate, setLoadingCreate] = useState(false);
    const [loadingAuthors, setLoadingAuthors] = useState(false);
    
    const user = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const [form] = Form.useForm();

    // ==================== FETCH AUTHORS ====================
    const fetchAllAuthors = async () => {
        setLoadingAuthors(true);
        try {
            const token = user?.access_token || localStorage.getItem('access_token');
            const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

            const res = await axios.get(`${process.env.REACT_APP_API_URL}/authors`, config);
            console.log('👥 Danh sách tác giả:', res.data);
            setAuthors(res.data || []);
        } catch (error) {
            console.error('❌ Lỗi tải tác giả:', error);
            message.error('Không thể tải danh sách tác giả');
        }
        setLoadingAuthors(false);
    };

    // ==================== FETCH PRODUCTS ====================
    const fetchAllProducts = async () => {
        setIsLoading(true);
        try {
            const token = user?.access_token || localStorage.getItem('access_token');
            const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

            const res = await axios.get(`${process.env.REACT_APP_API_URL}/books`, config);
            console.log('📚 Danh sách sách:', res.data);
            
            const booksWithKey = (res.data || []).map((book, index) => ({
                ...book,
                key: book.Book_ID || book.ISBN || index
            }));
            
            setProducts(booksWithKey);
        } catch (error) {
            console.error('❌ Lỗi tải sách:', error);
            if (error.response?.status === 401) {
                localStorage.removeItem('access_token');
                dispatch(resetUser());
                message.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else {
                message.error('Lỗi tải sách: ' + (error.response?.data?.error || error.message));
            }
        }
        setIsLoading(false);
    };

    useEffect(() => {
        fetchAllProducts();
        fetchAllAuthors(); // ✅ LOAD AUTHORS KHI COMPONENT MOUNT
    }, []);

    // ==================== DELETE BOOK ====================
    const handleDelete = async (bookId) => {
        try {
            const token = user?.access_token || localStorage.getItem('access_token');
            
            if (!token) {
                message.error('Bạn chưa đăng nhập!');
                return;
            }

            await axios.delete(
                `${process.env.REACT_APP_API_URL}/books/${bookId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            message.success('Xóa sách thành công!');
            fetchAllProducts();
        } catch (error) {
            console.error('❌ Lỗi xóa sách:', error);
            const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Lỗi không xác định';
            message.error(`Không thể xóa: ${errorMsg}`);
        }
    };

    // ==================== FETCH BOOK DETAIL (for Edit) ====================
    const fetchBookDetail = async (bookId) => {
        try {
            const token = user?.access_token || localStorage.getItem('access_token');
            const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

            const res = await axios.get(`${process.env.REACT_APP_API_URL}/books/${bookId}`, config);
            console.log('📖 Chi tiết sách:', res.data);
            return res.data;
        } catch (error) {
            console.error('❌ Lỗi tải chi tiết sách:', error);
            message.error('Không thể tải thông tin sách');
            return null;
        }
    };

    // ==================== OPEN EDIT MODAL ====================
    const handleEdit = async (record) => {
        console.log('✏️ Editing book:', record);
        setIsEditMode(true);
        setEditingBook(record);
        
        // ✅ LẤY CHI TIẾT SÁCH (bao gồm danh sách Author_ID)
        const bookDetail = await fetchBookDetail(record.Book_ID);
        
        if (!bookDetail) {
            message.error('Không thể tải thông tin sách để chỉnh sửa');
            return;
        }
        setEditingBook({
            ...record,
            Stock_quantity: Number(bookDetail.Stock_quantity),
        });

        // ✅ XỬ LÝ AUTHORS_LIST
        // Backend trả về: "Nguyễn Văn A | Trần Thị B"
        // Cần convert thành mảng Author_ID
        let authorIds = [];
        
        // Nếu backend trả về Authors_List (string) → parse thành array
        if (bookDetail.Authors_List) {
            // Tách chuỗi và tìm Author_ID tương ứng
            const authorNames = bookDetail.Authors_List.split(' | ');
            authorIds = authors
                .filter(author => 
                    authorNames.some(name => 
                        name.includes(author.First_name) || name.includes(author.Last_name)
                    )
                )
                .map(author => author.Author_ID);
        }

        // ✅ ĐIỀN DỮ LIỆU VÀO FORM
        form.setFieldsValue({
            title: bookDetail.Title,
            isbn: bookDetail.ISBN,
            Cover_URL: bookDetail.Cover_URL,
            price: bookDetail.Price,
            stock_quantity: bookDetail.Stock_quantity,
            publication_date: bookDetail.Publication_date ? moment(bookDetail.Publication_date) : null,
            pid: bookDetail.PID,
            cid: bookDetail.CID,
            authors: authorIds // ✅ SỬ DỤNG AUTHOR_ID
        });
        
        setIsModalOpen(true);
    };

    // ==================== TABLE COLUMNS ====================
    const columns = [
        { 
            title: 'Tên sách', 
            dataIndex: 'Title', 
            sorter: (a, b) => (a.Title || '').localeCompare(b.Title || ''),
            width: '25%'
        },
        { 
            title: 'Giá', 
            dataIndex: 'Price', 
            render: (price) => `${(price || 0).toLocaleString()} đ`,
            sorter: (a, b) => (a.Price || 0) - (b.Price || 0),
            width: '12%'
        },
        { 
            title: 'Tồn kho', 
            dataIndex: 'Stock_quantity',
            sorter: (a, b) => (a.Stock_quantity || 0) - (b.Stock_quantity || 0),
            width: '10%'
        },
        { 
            title: 'ISBN', 
            dataIndex: 'ISBN',
            width: '15%'
        },
        {
            title: 'Thao tác',
            key: 'action',
            width: '15%',
            render: (_, record) => (
                <div style={{ display: 'flex', gap: '8px' }}>
                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                        size="small"
                    >
                        Sửa
                    </Button>

                    <Popconfirm
                        title="Xác nhận xóa"
                        description={`Bạn có chắc muốn xóa "${record.Title}"?`}
                        onConfirm={() => handleDelete(record.Book_ID)}
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                    >
                        <Button
                            danger
                            icon={<DeleteOutlined />}
                            size="small"
                        >
                            Xóa
                        </Button>
                    </Popconfirm>
                </div>
            )
        }
    ];

    // ==================== CHECK DUPLICATE ISBN ====================
    const checkDuplicateISBN = (isbn) => {
        return products.some(product => 
            product.ISBN && 
            product.ISBN.toLowerCase() === isbn.toLowerCase() &&
            (!isEditMode || product.Book_ID !== editingBook?.Book_ID)
        );
    };

    // ==================== CREATE / UPDATE BOOK ====================
    const onFinish = async (values) => {
        console.log('📝 Dữ liệu form:', values);

        if (!user?.access_token) {
            message.error('Bạn chưa đăng nhập!');
            return;
        }

        if (!isEditMode || values.isbn !== editingBook?.ISBN) {
            if (checkDuplicateISBN(values.isbn)) {
                message.error(`ISBN "${values.isbn}" đã tồn tại trong hệ thống!`);
                return;
            }
        }

        setLoadingCreate(true);

        const payload = {
            title: values.title,
            isbn: values.isbn,
            cover_url: values.Cover_URL,
            stock_quantity: values.stock_quantity,
            price: values.price,
            publication_date: values.publication_date.format('YYYY-MM-DD'),
            pid: values.pid,
            cid: values.cid,
            authors: values.authors || [] // ✅ GỬI ARRAY AUTHOR_ID
        };
        if (isEditMode) {
            payload.expected_stock_quantity = Number(editingBook.Stock_quantity);
        }

        console.log('📤 Payload:', payload);

        try {
            let res;
            
            if (isEditMode) {
                res = await axios.put(
                    `${process.env.REACT_APP_API_URL}/books/${editingBook.Book_ID}`,
                    payload,
                    { 
                        headers: { 
                            Authorization: `Bearer ${user.access_token}`,
                            'Content-Type': 'application/json'
                        } 
                    }
                );
                message.success('Cập nhật sách thành công!');
            } else {
                res = await axios.post(
                    `${process.env.REACT_APP_API_URL}/books`,
                    payload,
                    { 
                        headers: { 
                            Authorization: `Bearer ${user.access_token}`,
                            'Content-Type': 'application/json'
                        } 
                    }
                );
                message.success('Tạo sách thành công!');
            }

            console.log('✅ Kết quả:', res);

            setIsModalOpen(false);
            setIsEditMode(false);
            setEditingBook(null);
            form.resetFields();
            fetchAllProducts();

        } catch (error) {
            console.error('❌ Lỗi:', error);
            
            if (error.response) {
                const errorMsg = error.response.data?.error || error.response.data?.message || 'Lỗi không rõ';
                
                if (errorMsg.toLowerCase().includes('isbn')) {
                    message.error('ISBN đã tồn tại trong hệ thống!');
                } else {
                    message.error(`Lỗi: ${errorMsg}`);
                }
                
                console.log('📋 Chi tiết lỗi:', error.response.data);
            } else if (error.request) {
                message.error('Không kết nối được server!');
            } else {
                message.error(`Lỗi: ${error.message}`);
            }
        } finally {
            setLoadingCreate(false);
        }
    };

    const onFinishFailed = (errorInfo) => {
        console.log('⚠️ Form validation failed:', errorInfo);
        message.error('Vui lòng điền đầy đủ thông tin!');
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setIsEditMode(false);
        setEditingBook(null);
        form.resetFields();
    };

    return (
        <div>
            <WrapperHeader>QUẢN LÝ SẢN PHẨM</WrapperHeader>
            
            <div style={{ marginTop: '10px' }}>
                <Button 
                    style={{ 
                        height: '150px', 
                        width: '150px', 
                        borderRadius: '6px', 
                        borderStyle: 'dashed' 
                    }} 
                    onClick={() => {
                        setIsEditMode(false);
                        setEditingBook(null);
                        form.resetFields();
                        setIsModalOpen(true);
                    }}
                >
                    <PlusOutlined style={{ fontSize: '60px' }} />
                </Button>
            </div>
            
            <div style={{ marginTop: '20px' }}>
                <TableComponent 
                    columns={columns} 
                    data={products} 
                    isLoading={isLoading} 
                />
            </div>

            {/* MODAL TẠO MỚI / SỬA */}
            <Modal 
                centered 
                title={isEditMode ? 'Sửa thông tin sách' : 'Tạo sản phẩm mới'}
                open={isModalOpen} 
                onCancel={handleModalClose}
                footer={null} 
                width={800}
            >
                <Form 
                    form={form} 
                    onFinish={onFinish}
                    onFinishFailed={onFinishFailed}
                    labelAlign="left" 
                    labelCol={{ span: 6 }} 
                    wrapperCol={{ span: 18 }}
                >
                    <Form.Item 
                        label="Tên sách" 
                        name="title" 
                        rules={[{ required: true, message: 'Vui lòng nhập tên sách!' }]}
                    >
                        <Input placeholder="Nhập tên sách" />
                    </Form.Item>

                    <Form.Item 
                        label="ISBN" 
                        name="isbn" 
                        rules={[
                            { required: true, message: 'Vui lòng nhập ISBN!' },
                            {
                                validator: async (_, value) => {
                                    if (value && checkDuplicateISBN(value)) {
                                        return Promise.reject('ISBN này đã tồn tại!');
                                    }
                                    return Promise.resolve();
                                }
                            }
                        ]}
                    >
                        <Input placeholder="Ví dụ: 9783161484100" />
                    </Form.Item>

                    <Form.Item 
                        label="URL Ảnh bìa" 
                        name="Cover_URL" 
                        rules={[
                            { required: true, message: 'Vui lòng nhập URL!' },
                            { type: 'url', message: 'URL không hợp lệ!' }
                        ]}
                    >
                        <Input placeholder="https://example.com/image.jpg" />
                    </Form.Item>

                    <Form.Item 
                        label="Giá" 
                        name="price" 
                        rules={[
                            { required: true, message: 'Vui lòng nhập giá!' },
                            { type: 'number', min: 0, message: 'Giá phải >= 0' }
                        ]}
                    >
                        <InputNumber 
                            style={{width: '100%'}} 
                            placeholder="VNĐ"
                            formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={value => value.replace(/,/g, '')}
                        />
                    </Form.Item>

                    <Form.Item 
                        label="Số lượng tồn kho" 
                        name="stock_quantity" 
                        rules={[
                            { required: true, message: 'Vui lòng nhập số lượng!' },
                            { type: 'number', min: 0, message: 'Số lượng phải >= 0' }
                        ]}
                    >
                        <InputNumber 
                            style={{width: '100%'}} 
                            min={0} 
                            placeholder="Nhập số lượng"
                        />
                    </Form.Item>

                    <Form.Item 
                        label="Ngày xuất bản" 
                        name="publication_date"
                        rules={[{ required: true, message: 'Vui lòng chọn ngày xuất bản!' }]}
                    >
                        <DatePicker 
                            style={{width: '100%'}} 
                            format="YYYY-MM-DD"
                            placeholder="Chọn ngày xuất bản"
                        />
                    </Form.Item>

                    <Form.Item 
                        label="Mã nhà xuất bản" 
                        name="pid"
                        rules={[{ required: true, message: 'Vui lòng nhập mã NXB!' }]}
                    >
                        <Input placeholder="Ví dụ: PUB001" />
                    </Form.Item>

                    <Form.Item 
                        label="Mã bộ sưu tập" 
                        name="cid"
                        rules={[{ required: true, message: 'Vui lòng nhập mã bộ sưu tập!' }]}
                    >
                        <Input placeholder="Ví dụ: COL001" />
                    </Form.Item>

                    {/* ✅ SELECT TÁC GIẢ - DROPDOWN THAY VÌ NHẬP TAY */}
                    <Form.Item 
                        label="Tác giả" 
                        name="authors"
                        rules={[{ required: true, message: 'Vui lòng chọn ít nhất 1 tác giả!' }]}
                    >
                        <Select 
                            mode="multiple"
                            style={{ width: '100%' }}
                            placeholder="Chọn tác giả"
                            loading={loadingAuthors}
                            showSearch
                            filterOption={(input, option) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                            options={authors.map(author => ({
                                label: `${author.First_name} ${author.Last_name}`,
                                value: author.Author_ID
                            }))}
                        />
                    </Form.Item>
                     
                    <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
                        <Button 
                            type="primary" 
                            htmlType="submit"
                            loading={loadingCreate}
                            style={{ marginRight: 8 }}
                        >
                            {loadingCreate 
                                ? (isEditMode ? 'Đang cập nhật...' : 'Đang tạo...') 
                                : (isEditMode ? 'Cập nhật' : 'Tạo sản phẩm')
                            }
                        </Button>
                        <Button onClick={handleModalClose}>
                            Hủy
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AdminProduct;