const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");

jest.setTimeout(10000); 


beforeAll(async () => {
  await mongoose.connect("mongodb://127.0.0.1:27017/shoppinglist_test");
});


afterAll(async () => {
  await mongoose.connection.close();
});

let testListId;


test("LIST – success scenario", async () => {
  const response = await request(app).get("/shoppingList/list");
  expect(response.statusCode).toBe(200);
  expect(response.body.shoppingLists).toBeDefined();
});

test("LIST – alternative scenario (check response format)", async () => {
  const response = await request(app).get("/shoppingList/list");
  expect(Array.isArray(response.body.shoppingLists)).toBe(true);
});

// ================== CREATE ==================
test("CREATE – success scenario", async () => {
  const response = await request(app)
    .post("/shoppingList/create")
    .send({
      name: "Test shopping list",
      owner: "testUser"
    });

  expect(response.statusCode).toBe(200);
  expect(response.body.shoppingList).toBeDefined();
  expect(response.body.shoppingList.name).toBe("Test shopping list");

  
  testListId = response.body.shoppingList._id;
});

test("CREATE – alternative scenario (missing name)", async () => {
  const response = await request(app)
    .post("/shoppingList/create")
    .send({ owner: "testUser" });

  expect(response.statusCode).toBe(400);
});


test("GET – success scenario", async () => {
  const response = await request(app).get(`/shoppingList/get/${testListId}`);
  expect(response.statusCode).toBe(200);
  expect(response.body.shoppingList).toBeDefined();
  expect(response.body.shoppingList._id).toBe(testListId);
});

test("GET – alternative scenario (non-existent ID)", async () => {
  const response = await request(app).get("/shoppingList/get/123456789012345678901234");
  expect(response.statusCode).toBe(404);
});


test("UPDATE – success scenario", async () => {
  const response = await request(app)
    .put("/shoppingList/update")
    .send({ id: testListId, name: "Updated name" });

  expect(response.statusCode).toBe(200);
  expect(response.body.shoppingList.name).toBe("Updated name");
});

test("UPDATE – alternative scenario (missing ID)", async () => {
  const response = await request(app)
    .put("/shoppingList/update")
    .send({ name: "No ID" });

  expect(response.statusCode).toBe(400);
});


test("DELETE – success scenario", async () => {
  const response = await request(app)
    .delete("/shoppingList/delete")
    .send({ id: testListId });

  expect(response.statusCode).toBe(200);
  expect(response.body.message).toBe("Seznam odstraněn");
});

test("DELETE – alternative scenario (missing ID)", async () => {
  const response = await request(app)
    .delete("/shoppingList/delete")
    .send({});

  expect(response.statusCode).toBe(400);
});
