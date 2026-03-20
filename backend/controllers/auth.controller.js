const crypto = require("crypto")
const bcrypt = require("bcryptjs")
const User = require("../models/User")
const jwt = require("jsonwebtoken")
const cloudinary = require("../config/cloudinary");
// const sendEmail = require("../services/email.service")



exports.register = async (req, res) => {

  const { firstname, lastname, email, password, phone, postalcode, address, image } = req.body
     
  let upload = { url: "", public_id: "none" };

  if (image) {
    const uploadRes = await cloudinary.uploader.upload(image, {
      folder: "user_avatars",
    });

    upload = {
      url: uploadRes.secure_url,
      public_id: uploadRes.public_id
    };
  }

  const hash = await bcrypt.hash(password, 10)

  const user = new User({
    user_first_name: firstname,
    user_last_name: lastname || "",
    user_email: email,
    user_password: hash,
    user_phone: phone || "",
    user_postal_code: postalcode || "",
    user_address: address || "",
    avatar: upload.url ? upload : { url: "", public_id: "none" }
  })

  await user.save()

/*
  const verifyLink =
    `http://localhost:3000/verify?token=${verifyToken}`

  await sendEmail(email, verifyLink)

  res.json({
    msg: "register success, check email"
  })
*/

  res.json({
    msg: "register success"
  })

}



exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-user_password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.login = async (req, res) => {

  const { email, password } = req.body

  const user = await User.findOne({ user_email: email })

  if (!user) {
    return res.status(400).json({ msg: "user not found" })
  }

  const match = await bcrypt.compare(password, user.user_password)

  if (!match) {
    return res.status(400).json({ msg: "wrong password" })
  }

  const token = jwt.sign(
    { id: user._id, role: user.user_role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  )

  res.json({ 
    token,
    user: {
      _id: user._id,
      user_email: user.user_email,
      user_first_name: user.user_first_name,
      user_last_name: user.user_last_name,
      user_role: user.user_role
    }
  })
}






/*

exports.verifyEmail = async (req, res) => {

  const { token } = req.query

  const user = await User.findOne({
    verifyToken: token
  })

  if (!user) {
    return res.status(400).send("invalid token")
  }

  user.emailVerified = true
  user.verifyToken = null

  await user.save()

  res.send("email verified")

}

*/


