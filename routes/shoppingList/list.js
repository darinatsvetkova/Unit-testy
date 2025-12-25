const express = require("express");
const router = express.Router();
const Joi = require("joi"); 
const ShoppingList = require("../../models/shopping");


const querySchema = Joi.object({
  owner: Joi.string().optional(),
  archived: Joi.boolean().optional(),
  member: Joi.string().optional(),
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(10)
});

router.get("/", async (req, res) => {
  try {
    
    const { error, value } = querySchema.validate(req.query);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { owner, archived, member, page, pageSize } = value;

   
    const filter = {};
    if (owner) filter.owner = owner;
    if (archived !== undefined) filter.archived = archived;
    if (member) filter.members = member;

   
    const totalItems = await ShoppingList.countDocuments(filter);

  
    const shoppingLists = await ShoppingList.find(filter)
      .skip((page - 1) * pageSize)
      .limit(pageSize);

    
    res.json({
      shoppingLists,
      pageInfo: { totalItems, page, pageSize },
      uuAppErrorMap: {}
    });

  } catch (err) {
    res.status(500).json({
      error: "Server error",
      details: err.toString()
    });
  }
});

module.exports = router;


