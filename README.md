# Duckstruct web server example

A fruit shop written in Duckstruct: a page for buying fruits, the JSON API behind it, and a
SQLite database that keeps what was bought.

<img src="screenshot.png" width="480" alt="The shop's page: six fruits for sale, each with a price, a quantity and a Buy button, above a table of purchases with their costs and total">

- `src/main.ds`: the server and its routes
- `src/shop.ds`: the database, with its tests
- `public/`: the page

## Running it

You need [Duckstruct](https://github.com/jharrilim/duckstruct)'s compiler, `ds`, built to make
native programs. That takes [Rust](https://rustup.rs), a C compiler, and LLVM 22. Set
`LLVM_SYS_221_PREFIX` to the folder LLVM is installed in, then install `ds`:

```bash
export LLVM_SYS_221_PREFIX=/path/to/llvm-22
cargo install --git https://github.com/jharrilim/duckstruct --features llvm --locked duckstruct
```

With Homebrew, the folder is what `brew --prefix llvm@22` prints; with
[LLVM's packages for Debian and Ubuntu](https://apt.llvm.org), it's `/usr/lib/llvm-22`.

Then, from this folder, as the server looks for `public/` where it's run:

```bash
ds run
```

Open http://127.0.0.1:8080. Purchases are kept in a SQLite file, made the first time.

| Variable | Default | What it sets |
|---|---|---|
| `PORT` | `8080` | the port to listen on |
| `DATABASE` | `shop.db` | the file purchases are kept in |

Run the tests with:

```bash
ds test
```

## The API

| Request | Body | What it does |
|---|---|---|
| `GET /api/fruits` | | lists the fruits for sale |
| `GET /api/purchases` | | lists what was bought |
| `GET /api/purchases/:id` | | gives one purchase |
| `POST /api/purchases` | `{"fruit_id": 1, "quantity": 3}` | buys a fruit |
| `PUT /api/purchases/:id` | `{"quantity": 5}` | changes how many |
| `DELETE /api/purchases/:id` | | cancels a purchase |

Prices are in cents. An error is answered with `{"error": "..."}`.
