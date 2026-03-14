const staffRepo = require("../../repositories/admin/staffs.repo");

const getStaffs = async (req,res)=>{

  try{

    const page = req.query.page || 1;
    const search = req.query.search || "";
    const role = req.query.role || "";

    const data = await staffRepo.getStaffs({
      page,
      search,
      role
    });

    res.json({
      success:true,
      ...data
    });

  }catch(err){

    res.status(500).json({
      success:false,
      message:err.message
    });

  }

};

const createStaff = async(req,res)=>{

  try{

    const staff = await staffRepo.createStaff(req.body);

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

    const staff = await staffRepo.resetPassword(req.params.id);

    res.json({
      success:true,
      item:staff
    });

  }catch(err){

    res.status(500).json({success:false});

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