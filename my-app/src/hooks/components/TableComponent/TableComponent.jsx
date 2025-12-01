import { Table } from 'antd';
import React from 'react';

const TableComponent = (props) => {
    const { 
        columns = [], 
        data = [],  // ✅ PROP CHÍNH
        isLoading = false,
        pagination = {
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} mục`,
            pageSizeOptions: ['10', '20', '50']
        },
        scroll = { x: 800 }
    } = props;

    return (
        <div>
            <style>
                {`
                    .ant-table-thead > tr > th {
                        background-color: #1890ff !important;
                        color: white !important;
                        font-weight: bold !important;
                        font-size: 16px !important;
                    }
                `}
            </style>
            
            <Table
                columns={columns}
                dataSource={data}
                loading={isLoading}
                pagination={pagination}
                scroll={scroll}
            />
        </div>
    );
};

export default TableComponent;