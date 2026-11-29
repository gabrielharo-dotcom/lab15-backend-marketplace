const router = require("express").Router();
const controller = require("../controllers/product.controller");
const { authenticate, authorize } = require("../auth");

router.use(authenticate, authorize("CUSTOMER", "ADMIN"));
router.get("/", controller.list);
router.get("/:id", controller.findProduct, (req, res) => res.json(req.product));
router.post("/", authorize("ADMIN"), controller.validateProduct, controller.create);
router.put("/:id", authorize("ADMIN"), controller.findProduct, controller.validateProduct, controller.update);
router.delete("/:id", authorize("ADMIN"), controller.findProduct, controller.remove);
router.post("/:id/purchases", controller.findProduct, controller.buy);

module.exports = router;
