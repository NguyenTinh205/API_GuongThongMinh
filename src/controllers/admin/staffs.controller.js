const staffRepo = require("../../repositories/admin/staffs.repo");
const bcrypt = require("bcryptjs");
const getStaffs = async (req,res)=>{

  try{
    const shop_id = req.user?.shop_id || '2afdfe66-bf8e-44d3-a49b-e57962236df6';
    const page = req.query.page || 1;
    const search = req.query.search || "";
    const role = req.query.role || "";

    const data = await staffRepo.getStaffs({
      shopId:shop_id,
      page,
      search,
      role
    });

    res.json({
      success:true,
      ...data
    });

  }catch(err){

    console.error("LỖI STAFF CONTROLLER:", err.message);
    res.status(500).json({ success: false, message: err.message });

  }

};

const createStaff = async(req,res)=>{

  try{
    
    const { shop_id } = req.user; // Lấy shop_id từ admin đang tạo
    const { username, password, role, email, phone } = req.body;

    // Mã hóa mật khẩu thay vì để 123456
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password || '123456', salt);
    
    const staff = await staffRepo.createStaff({
      shop_id,
      username,
      passwordHash, // Gửi pass đã mã hóa
      role,
      email,
      phone
    });

    res.json({
      success:true,
      item:staff
    });

  }catch(err){

    res.status(500).json({
      success:false,
      message:err.message
    });

  }

};

const updateStaff = async(req,res)=>{

  try{

    const staff = await staffRepo.updateStaff(
      req.params.id,
      req.body
    );

    res.json({
      success:true,
      item:staff
    });

  }catch(err){

    res.status(500).json({
      success:false
    });

  }

};

const deleteStaff = async(req,res)=>{

  try{

    await staffRepo.deleteStaff(req.params.id);

    res.json({success:true});

  }catch(err){

    res.status(500).json({success:false});

  }

};

const lockStaff = async(req,res)=>{

  try{

    const staff = await staffRepo.lockStaff(req.params.id);

    res.json({
      success:true,
      item:staff
    });

  }catch(err){

    res.status(500).json({success:false});

  }

};

const resetPassword = async(req,res)=>{

  try{
    const salt = await bcrypt.genSalt(10);
    const defaultHashedPw = await bcrypt.hash('123456', salt);

    const staff = await staffRepo.resetPassword(req.params.id);

    res.json({
      success: true,
      message: "Mật khẩu đã được đặt lại thành 123456",
      item: staff
    });

  }catch(err){
    res.status(500).json({ success: false, message: "Không thể đặt lại mật khẩu" });
  }

};

module.exports={
  getStaffs,
  createStaff,
  updateStaff,
  deleteStaff,
  lockStaff,
  resetPassword
};