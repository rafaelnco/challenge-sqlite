const express = require('express')
const app = express()
const port = 3000

const sqlite3 = require('sqlite3').verbose()
const db = new sqlite3.Database(':memory:')

//db.close()

db.serialize(() => {
  db.run('CREATE TABLE lorem (info TEXT)')

  db.run("CREATE VIRTUAL TABLE produtos USING fts4(id INTEGER PRIMARY KEY, nome TEXT, estoque NUMBER, criacao DATE)")
  db.run("CREATE VIRTUAL TABLE clientes USING fts4(id INTEGER PRIMARY KEY, nome TEXT, email TEXT, criacao DATE)")


})

app.get('/', async (req, res) => {

  const result = await new Promise(resolve => {
    db.all('SELECT rowid AS id, info FROM lorem', (err, data) => {
      resolve(data)
    })
  })
  res.send(result)
})




/**
 *  cadastrar um produto
 */
app.post("/produtos", async (req, res) => {
  const { nome, estoque, criacao, id = Number(String(Math.random()).substring(2)) } = req.query
  if (!nome || !estoque || !criacao || !id) {
    res.status(500)
    res.send("Error")
  } else {
    const statement = `INSERT INTO produtos VALUES (${[id, nome, estoque, criacao].map(_ => `"${_}"`).join(", ")})`
    try {

    db.run(statement)
    } catch (error) {
      console.log({ error })
    }
    res.send(req.query)
  }
})

/**
 *  listar produtos (com possibilidade de consulta por parâmetros simples, ex.: busca ou paginação)
 */
app.get("/produtos", async (req, res) => {
  const { nome, page = 0 } = req.query
  const offset = 5
  if (nome) {
    /* const result = await new Promise(resolve => {
      db.all(`SELECT id, nome, estoque, criacao FROM produtos WHERE nome = "${nome}"`, (err, data) => {
        resolve(data)
      })
    })
    res.send(result) */
    const result = await new Promise(resolve => {
      db.all(`SELECT * FROM produtos WHERE produtos MATCH "${nome}"`, (err, data) => {
        resolve(data)
      })
    })
    res.send(result)
  } else {
    const result = await new Promise(resolve => {
      db.all(`SELECT id, nome, estoque, criacao FROM produtos LIMIT ${offset} OFFSET ${page * offset}`, (err, data) => {
        resolve(data)
      })
    })
    res.send(result)
  }
})

/**
 *  buscar produto pelo ID
 */
app.get("/produtos/:id", async (req, res) => {
  console.log({ params: req.params, id: req.params.id })
  const result = await new Promise(resolve => {
    db.all(`SELECT id, nome, estoque, criacao FROM produtos WHERE id = "${req.params.id}"`, (err, data) => {
      resolve(data)
    })
  })
  res.send(result)
})

/**
 *  cadastrar um cliente
 */
app.post("/clientes", async (req, res) => {
  const { nome, email, criacao, id } = req.query
  const result = await new Promise(resolve => {
    db.all(`SELECT id FROM clientes WHERE email = "${email}"`, (err, data) => {
      resolve(data)
    })
  })
  if (!!result.length) {
    res.status(500)
    res.send("Error: email already used")
    return
  }
  if (!nome || !email || !criacao || !id) {
    res.status(500)
    res.send("Error")
    return
  } else {
    const statement = `INSERT INTO clientes VALUES (${[id, nome, email, criacao].map(_ => `"${_}"`).join(", ")})`
    db.run(statement)
    res.send(req.query)
  }
})

/**
 *  listar clientes
 */
app.get("/clientes", async (req, res) => {
  const { nome, page = 0 } = req.query
  const offset = 5
  if (nome) {
    /* const result = await new Promise(resolve => {
      db.all(`SELECT id, nome, estoque, criacao FROM clientes WHERE nome = "${nome}"`, (err, data) => {
        resolve(data)
      })
    })
    res.send(result) */
    const result = await new Promise(resolve => {
      db.all(`SELECT * FROM clientes WHERE clientes MATCH "${nome}"`, (err, data) => {
        resolve(data)
      })
    })
    res.send(result)
  } else {
    const result = await new Promise(resolve => {
      db.all(`SELECT id, nome, email, criacao FROM clientes LIMIT ${offset} OFFSET ${page * offset}`, (err, data) => {
        resolve(data)
      })
    })
    res.send(result)
  }
})

/**
 *  buscar cliente pelo ID
 */
app.get("/clientes/:id", async (req, res) => {
  console.log({ params: req.params, id: req.params.id })
  const result = await new Promise(resolve => {
    db.all(`SELECT id, nome, email, criacao FROM clientes WHERE id = "${req.params.id}"`, (err, data) => {
      resolve(data)
    })
  })
  res.send(result)
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
