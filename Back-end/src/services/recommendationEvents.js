async function recordServerEvent(connection, { userId, eventType, sessionId = null, bundleId = null, requestId, metadata = null }) {
    const [result] = await connection.query(
        `INSERT INTO Recommendation_Event (User_ID, Event_Type, Session_ID, Bundle_ID, Request_ID, Metadata)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE Event_ID = LAST_INSERT_ID(Event_ID)`,
        [userId, eventType, sessionId, bundleId, requestId, metadata ? JSON.stringify(metadata) : null]
    );
    return result.affectedRows === 1;
}
module.exports = { recordServerEvent };
