const express = require("express"),
  app = express(),
  PORT = 3000;

app.set("view engine", "ejs");
app.set("views", "./views");
app.use(express.static("public"));



const avgPercentage =
    trashData.reduce((sum, trash) => sum + Number(trash.percentage), 0) /
    trashData.length,
  valueAvgPercentage = avgPercentage.toFixed(0),
  dataLength = trashData.length;
app.get("/", (req, res) => {

  // console.log(trashData);

  res.render("index", {
    title: "Beranda",
    trashData,
    valueAvgPercentage,
    dataLength,
  });
});

app.get("/comp/detail-trash/:id", (req, res) => {
  const { id } = req.params;

  res.render("comp/detail", {
    trashData: trashData.filter((t) => t.id == parseInt(id))[0],
  });
});

app.get("/comp/dashboard/", (req, res) => {
  res.render("comp/dashboard", {
    trashData,dataLength,valueAvgPercentage
  })
})

app.listen(PORT, () => console.log(`SERVER BERJALAN DI ${PORT}`));
