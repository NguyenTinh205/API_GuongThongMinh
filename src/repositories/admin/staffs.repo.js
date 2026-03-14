const db = require("../../config/database");

const PAGE_SIZE = 6;

const getStaffs = async({page,search,role})=>{

  const offset = (Number(page) - 1) * PAGE_SIZE;

  let where = `WHERE 1=1`;
  let params = [];
  let index = 1;

  if(search){

    where += ` AND username ILIKE $${index}`;
    params.push(`%${search}%`);
    index++;

  }

  if(role){

    where += ` AND role=$${index}`;
    params.push(role);
    index++;

  }

  const staffs = await db.query(
    `
    SELECT *
    FROM shop_staffs
    ${where}
    ORDER BY created_at DESC
    LIMIT ${PAGE_SIZE}
    OFFSET ${offset}
    `,
    params
  );

  const count = await db.query(
    `
    SELECT COUNT(*)
    FROM shop_staffs
    ${where}
    `,
    params
  );

  return{
    items:staffs.rows,
    total:parseInt(count.rows[0].count)
  };

};

const createStaff = async(data)=>{

  const result = await db.query(
    `
    INSERT INTO shop_staffs
    (
      id,
      shop_id,
      username,
      password_hash,
      role,
      email,
      phone,
      is_active,
      created_at
    )
    VALUES
    (
      gen_random_uuid(),
      $1,$2,'123456',$3,$4,$5,true,NOW()
    )
    RETURNING *
    `,
    [
      data.shop_id,
      data.username,
      data.role,
      data.email,
      data.phone
    ]
  );

  return result.rows[0];

};

const updateStaff = async(id,data)=>{

  const result = await db.query(
    `
    UPDATE shop_staffs
    SET
      username=$1,
      email=$2,
      phone=$3,
      role=$4
    WHERE id=$5
    RETURNING *
    `,
    [
      data.username,
      data.email,
      data.phone,
      data.role,
      id
    ]
  );

  return result.rows[0];

};

const deleteStaff = async(id)=>{

  await db.query(
    `DELETE FROM shop_staffs WHERE id=$1`,
    [id]
  );

};

const lockStaff = async(id)=>{

  const result = await db.query(
    `
    UPDATE shop_staffs
    SET is_active = NOT is_active
    WHERE id=$1
    RETURNING *
    `,
    [id]
  );

  return result.rows[0];

};

const resetPassword = async(id)=>{

  const result = await db.query(
    `
    UPDATE shop_staffs
    SET password_hash='123456'
    WHERE id=$1
    RETURNING *
    `,
    [id]
  );

  return result.rows[0];

};

module.exports={
  getStaffs,
  createStaff,
  updateStaff,
  deleteStaff,
  lockStaff,
  resetPassword
};