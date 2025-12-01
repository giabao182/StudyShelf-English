import React, { useState, useEffect } from 'react';
import { Tabs, List, Card, Empty, Button, message, Popconfirm, Tag, Spin } from 'antd';
import { EyeOutlined, SearchOutlined, DeleteOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import moment from 'moment';

const { TabPane } = Tabs;

const HistoryPage = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.user);

  const [browsingHistory, setBrowsingHistory] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [loadingBrowsing, setLoadingBrowsing] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(true);
  const [activeTab, setActiveTab] = useState('browsing');
  const [booksData, setBooksData] = useState({}); // Cache dữ liệu sách

  // ============================================
  // FETCH BOOKS DATA (để lấy Cover_URL)
  // ============================================
  const fetchBooksData = async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/books`);
      const data = res.data;
      
      // Tạo map: Book_ID -> Book Data
      const booksMap = {};
      if (Array.isArray(data)) {
        data.forEach(book => {
          booksMap[book.Book_ID] = book;
        });
      }
      setBooksData(booksMap);
    } catch (error) {
      console.error('Error fetching books data:', error);
    }
  };

  // ============================================
  // FETCH BROWSING HISTORY
  // ============================================
  const fetchBrowsingHistory = async () => {
    if (!user?.access_token) {
      message.warning('Vui lòng đăng nhập để xem lịch sử!');
      navigate('/sign-in');
      return;
    }
    
    setLoadingBrowsing(true);
    try {
      const res = await axios.get(
        `${process.env.REACT_APP_API_URL}/history/browsing`,
        { headers: { Authorization: `Bearer ${user.access_token}` } }
      );
      
      const data = res.data;
      setBrowsingHistory(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching browsing history:', error);
      message.error('Lỗi khi tải lịch sử duyệt web');
      setBrowsingHistory([]);
    } finally {
      setLoadingBrowsing(false);
    }
  };

  // ============================================
  // FETCH SEARCH HISTORY
  // ============================================
  const fetchSearchHistory = async () => {
    if (!user?.access_token) {
      message.warning('Vui lòng đăng nhập để xem lịch sử!');
      navigate('/sign-in');
      return;
    }

    setLoadingSearch(true);
    try {
      const res = await axios.get(
        `${process.env.REACT_APP_API_URL}/history/search`,
        { headers: { Authorization: `Bearer ${user.access_token}` } }
      );
      
      const data = res.data.data || res.data;
      setSearchHistory(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching search history:', error);
      message.error('Lỗi khi tải lịch sử tìm kiếm');
      setSearchHistory([]);
    } finally {
      setLoadingSearch(false);
    }
  };

  // ============================================
  // DELETE BROWSING HISTORY ITEM
  // ============================================
  const deleteBrowsingItem = async (browsingId) => {
    try {
      await axios.delete(
        `${process.env.REACT_APP_API_URL}/history/browsing/${browsingId}`,
        { headers: { Authorization: `Bearer ${user.access_token}` } }
      );
      message.success('Đã xóa khỏi lịch sử duyệt web');
      fetchBrowsingHistory();
    } catch (error) {
      console.error('Error deleting browsing history:', error);
      message.error('Lỗi khi xóa lịch sử');
    }
  };

  // ============================================
  // DELETE SEARCH HISTORY ITEM
  // ============================================
  const deleteSearchItem = async (searchId) => {
    try {
      await axios.delete(
        `${process.env.REACT_APP_API_URL}/history/search/${searchId}`,
        { headers: { Authorization: `Bearer ${user.access_token}` } }
      );
      message.success('Đã xóa khỏi lịch sử tìm kiếm');
      fetchSearchHistory();
    } catch (error) {
      console.error('Error deleting search history:', error);
      message.error('Lỗi khi xóa lịch sử');
    }
  };

  // ============================================
  // CLEAR ALL BROWSING HISTORY
  // ============================================
  const clearAllBrowsing = async () => {
    try {
      await axios.delete(
        `${process.env.REACT_APP_API_URL}/history/browsing`,
        { headers: { Authorization: `Bearer ${user.access_token}` } }
      );
      message.success('Đã xóa toàn bộ lịch sử duyệt web');
      setBrowsingHistory([]);
    } catch (error) {
      console.error('Error clearing browsing history:', error);
      message.error('Lỗi khi xóa lịch sử');
    }
  };

  // ============================================
  // CLEAR ALL SEARCH HISTORY
  // ============================================
  const clearAllSearch = async () => {
    try {
      await axios.delete(
        `${process.env.REACT_APP_API_URL}/history/search`,
        { headers: { Authorization: `Bearer ${user.access_token}` } }
      );
      message.success('Đã xóa toàn bộ lịch sử tìm kiếm');
      setSearchHistory([]);
    } catch (error) {
      console.error('Error clearing search history:', error);
      message.error('Lỗi khi xóa lịch sử');
    }
  };

  // ============================================
  // SEARCH AGAIN
  // ============================================
  const handleSearchAgain = (query) => {
    navigate(`/products?search=${encodeURIComponent(query)}`);
  };

  // ============================================
  // GET COVER URL (từ cache hoặc item)
  // ============================================
  const getCoverUrl = (item) => {
    // 1. Nếu item đã có Cover_URL -> dùng luôn
    if (item.Cover_URL) return item.Cover_URL;
    
    // 2. Nếu không có -> lấy từ booksData cache
    const bookData = booksData[item.Book_ID];
    if (bookData && bookData.Cover_URL) return bookData.Cover_URL;
    
    // 3. Fallback
    return 'https://via.placeholder.com/200';
  };

  // ============================================
  // LOAD DATA ON MOUNT
  // ============================================
  useEffect(() => {
    // Load books data trước để có Cover_URL
    fetchBooksData();
    
    if (user?.access_token) {
      fetchBrowsingHistory();
      fetchSearchHistory();
    }
  }, [user?.access_token]);

  // ============================================
  // CHECK LOGIN
  // ============================================
  if (!user?.access_token) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', textAlign: 'center' }}>
        <Empty description="Vui lòng đăng nhập để xem lịch sử" />
        <Button type="primary" onClick={() => navigate('/sign-in')} style={{ marginTop: '20px' }}>
          Đăng nhập
        </Button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px' }}>
      <Card>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '30px' }}>
          <ClockCircleOutlined /> Lịch sử hoạt động
        </h1>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          {/* ============================================ */}
          {/* TAB 1: BROWSING HISTORY */}
          {/* ============================================ */}
          <TabPane
            tab={
              <span>
                <EyeOutlined /> Lịch sử duyệt web ({browsingHistory.length})
              </span>
            }
            key="browsing"
          >
            <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#666' }}>
                {browsingHistory.length} sách đã xem
              </span>
              {browsingHistory.length > 0 && (
                <Popconfirm
                  title="Xóa toàn bộ lịch sử duyệt web?"
                  description="Bạn có chắc chắn muốn xóa tất cả?"
                  onConfirm={clearAllBrowsing}
                  okText="Xóa"
                  cancelText="Hủy"
                >
                  <Button danger icon={<DeleteOutlined />}>
                    Xóa tất cả
                  </Button>
                </Popconfirm>
              )}
            </div>

            {loadingBrowsing ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" />
              </div>
            ) : browsingHistory.length === 0 ? (
              <Empty description="Chưa có lịch sử duyệt web" />
            ) : (
              <List
                grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 5 }}
                dataSource={browsingHistory}
                renderItem={(item) => (
                  <List.Item key={item.Browsing_ID}>
                    <Card
                      hoverable
                      cover={
                        <img
                          alt={item.Title}
                          src={getCoverUrl(item)}
                          style={{ height: '200px', objectFit: 'cover', cursor: 'pointer' }}
                          onClick={() => navigate(`/product-details/${item.Book_ID}`)}
                        />
                      }
                      actions={[
                        <Popconfirm
                          key="delete"
                          title="Xóa khỏi lịch sử?"
                          onConfirm={() => deleteBrowsingItem(item.Browsing_ID)}
                          okText="Xóa"
                          cancelText="Hủy"
                        >
                          <DeleteOutlined style={{ color: 'red' }} />
                        </Popconfirm>
                      ]}
                    >
                      <Card.Meta
                        title={
                          <div
                            style={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              cursor: 'pointer'
                            }}
                            onClick={() => navigate(`/product-details/${item.Book_ID}`)}
                          >
                            {item.Title}
                          </div>
                        }
                        description={
                          <div>
                            <div style={{ color: '#999', fontSize: '12px', marginTop: '5px' }}>
                              {moment(item.View_date).format('DD/MM/YYYY HH:mm')}
                            </div>
                            <div style={{ color: 'rgb(255, 57, 69)', fontWeight: 'bold', marginTop: '8px' }}>
                              {item.Price?.toLocaleString()} VNĐ
                            </div>
                          </div>
                        }
                      />
                    </Card>
                  </List.Item>
                )}
              />
            )}
          </TabPane>

          {/* ============================================ */}
          {/* TAB 2: SEARCH HISTORY */}
          {/* ============================================ */}
          <TabPane
            tab={
              <span>
                <SearchOutlined /> Lịch sử tìm kiếm ({searchHistory.length})
              </span>
            }
            key="search"
          >
            <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#666' }}>
                {searchHistory.length} lần tìm kiếm
              </span>
              {searchHistory.length > 0 && (
                <Popconfirm
                  title="Xóa toàn bộ lịch sử tìm kiếm?"
                  description="Bạn có chắc chắn muốn xóa tất cả?"
                  onConfirm={clearAllSearch}
                  okText="Xóa"
                  cancelText="Hủy"
                >
                  <Button danger icon={<DeleteOutlined />}>
                    Xóa tất cả
                  </Button>
                </Popconfirm>
              )}
            </div>

            {loadingSearch ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" />
              </div>
            ) : searchHistory.length === 0 ? (
              <Empty description="Chưa có lịch sử tìm kiếm" />
            ) : (
              <List
                itemLayout="horizontal"
                dataSource={searchHistory}
                renderItem={(item) => (
                  <List.Item
                    key={item.Search_ID}
                    actions={[
                      <Button
                        key="search"
                        type="link"
                        icon={<SearchOutlined />}
                        onClick={() => handleSearchAgain(item.Search_query)}
                      >
                        Tìm lại
                      </Button>,
                      <Popconfirm
                        key="delete"
                        title="Xóa khỏi lịch sử?"
                        onConfirm={() => deleteSearchItem(item.Search_ID)}
                        okText="Xóa"
                        cancelText="Hủy"
                      >
                        <Button type="link" danger icon={<DeleteOutlined />}>
                          Xóa
                        </Button>
                      </Popconfirm>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<SearchOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span
                            style={{ fontSize: '16px', fontWeight: '500', cursor: 'pointer' }}
                            onClick={() => handleSearchAgain(item.Search_query)}
                          >
                            "{item.Search_query}"
                          </span>
                          <Tag color={item.Result_count > 0 ? 'green' : 'red'}>
                            {item.Result_count} kết quả
                          </Tag>
                        </div>
                      }
                      description={
                        <span style={{ color: '#999', fontSize: '13px' }}>
                          {moment(item.Search_date).format('DD/MM/YYYY HH:mm:ss')}
                        </span>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default HistoryPage;