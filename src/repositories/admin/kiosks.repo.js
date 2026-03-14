const db = require("../../config/database");

const getKiosks = async () =>{
    const query=`
    SELECT
      k.id,
      k.name,
      k.location,
      k.status,
      k.last_active,
      ka.username
    FROM kiosks k
    LEFT JOIN kiosk_accounts ka ON ka.kiosk_id = k.id
    ORDER BY k.created_at ASC
    `;
    
    const result = await db.query(query);

    const now = Date.now();

    const items = result.rows.map((row,index)=>{
        const lastActive= row.last_active ? new Date(row.last_active):null;
        const isOnline =
        lastActive && now - lastActive.getTime() <= 5*60*1000;

        return {
            id: row.id,
            code: `K${String(index+1).padStart(3,"0")}`,
            name: row.name,
            location: row.location ||  "",
            status: row.status,
            is_online: Boolean(isOnline),
            last_active:row.last_active,
            username:row.username || null,
        }; 
    });

  return {
    items,
    summary: {
      total: items.length,
      online: items.filter((x) => x.is_online).length,
      offline: items.filter((x) => !x.is_online).length,
    },
  };
};

module.exports = {  
  getKiosks,
};