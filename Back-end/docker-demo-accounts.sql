-- Local demo accounts only. Run against the project's demo database.
-- Only replaces the original placeholder or its known seed hash.
-- Preserves passwords changed to values outside those legacy demo defaults.
USE BookHubVN;
START TRANSACTION;
UPDATE User SET Encrypted_password = '$2b$10$a2D7yaakE41cMh6o8jBzXei1D90YCnqNv0iSbIp4PsbIHop9AV3Zq'
WHERE User_ID = 'USR001' AND Username = 'alice_n'
AND Encrypted_password IN ('1', '$2b$10$NkEq/8USPjqtcoMy1yI5jOjtJTGY2QvNeBSfrr8W395BmLxlha71.');
UPDATE User SET Encrypted_password = '$2b$10$a2D7yaakE41cMh6o8jBzXei1D90YCnqNv0iSbIp4PsbIHop9AV3Zq'
WHERE User_ID = 'USR006' AND Username = 'hanh_h'
AND Encrypted_password IN ('1', '$2b$10$NkEq/8USPjqtcoMy1yI5jOjtJTGY2QvNeBSfrr8W395BmLxlha71.');
COMMIT;
SELECT U.Username, COALESCE(R.Role_name, 'Customer') AS Account_role
FROM User U
LEFT JOIN Administrator A ON A.User_ID = U.User_ID
LEFT JOIN Role R ON R.Role_ID = A.Role_No
WHERE U.Username IN ('alice_n', 'hanh_h');
