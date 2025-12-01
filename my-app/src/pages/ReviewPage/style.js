import styled from 'styled-components';
import {  Button, Card} from 'antd';

export const PageContainer = styled.div`
    background-color: #f5f5f5;
    min-height: 100vh;
    padding: 40px 0;
`;

export const ContentWrapper = styled.div`
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 20px;
`;

export const ReviewFormCard = styled(Card)`
    margin-bottom: 30px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    
    .ant-card-head {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 8px 8px 0 0;
        
        .ant-card-head-title {
            color: white;
            font-size: 18px;
            font-weight: bold;
        }
    }
`;

export const ReviewListCard = styled(Card)`
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    
    .ant-card-head {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        border-radius: 8px 8px 0 0;
        
        .ant-card-head-title {
            color: white;
            font-size: 18px;
            font-weight: bold;
        }
    }
`;

export const RatingSection = styled.div`
    margin-bottom: 20px;
`;

export const RatingLabel = styled.div`
    margin-bottom: 10px;
    font-weight: 600;
    font-size: 15px;
    color: #333;
`;

export const RatingDisplay = styled.span`
    margin-left: 15px;
    color: #666;
    font-size: 16px;
`;

export const ContentSection = styled.div`
    margin-bottom: 20px;
`;

export const SubmitButton = styled(Button)`
    width: 240px;
    height: 42px;
    font-size: 16px;
    font-weight: 600;
    border-radius: 6px;
`;

export const ReviewItem = styled(Card)`
    margin-bottom: 15px;
    border-radius: 6px;
    border-left: ${props => props.$isOwner ? '4px solid #667eea' : 'none'};
    transition: all 0.3s ease;
    
    &:hover {
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
`;

export const ReviewHeader = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 15px;
`;

export const ReviewerInfo = styled.div`
    flex: 1;
`;

export const ReviewerMeta = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
`;

export const ReviewerName = styled.div`
    font-size: 16px;
    font-weight: 600;
    color: #333;
`;

export const OwnerBadge = styled.span`
    margin-left: 10px;
    color: #667eea;
    font-size: 12px;
    font-weight: bold;
    background: #e8eaff;
    padding: 2px 8px;
    border-radius: 4px;
`;

export const ReviewDate = styled.span`
    color: #999;
    font-size: 13px;
`;

export const ReviewRating = styled.div`
    margin-bottom: 12px;
`;

export const ReviewContent = styled.div`
    color: #555;
    line-height: 1.8;
    font-size: 15px;
    white-space: pre-wrap;
`;

export const ActionButtons = styled.div`
    text-align: right;
`;

export const EmptyState = styled.div`
    text-align: center;
    padding: 60px 20px;
    color: #999;
    font-size: 16px;
`;

export const LoadingState = styled.div`
    text-align: center;
    padding: 60px 20px;
    color: #666;
    font-size: 16px;
`;