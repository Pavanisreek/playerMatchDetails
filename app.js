let express = require("express");
let app = express();
app.use(express.json());

let { open } = require("sqlite");
let sqlite3 = require("sqlite3");

let path = require("path");
let dbPath = path.join(__dirname, "cricketMatchDetails.db");

let db = null;

let initialize = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });
  } catch (e) {
    console.log(`DB Error: ${e.message}`);
    process.exit(1);
  }
};

initialize();

let playerDd = (obj) => {
  return {
    playerId: obj.player_id,
    playerName: obj.player_name,
  };
};

let matchDd = (obj) => {
  return {
    matchId: obj.match_id,
    match: obj.match,
    year: obj.year,
  };
};

let playerMatchDd = (obj) => {
  return {
    playerMatchId: obj.player_match_id,
    playerId: obj.player_id,
    matchId: obj.match_id,
    score: obj.score,
    fours: obj.fours,
    sixes: obj.sixes,
  };
};

app.get("/players/", async (request, response) => {
  let a = `SELECT * FROM player_details;`;
  let b = await db.all(a);
  response.send(b.map((e) => playerDd(e)));
});

app.get("/players/:playerId/", async (request, response) => {
  let { playerId } = request.params;
  let aa = `SELECT * FROM player_details WHERE player_id=${playerId};`;
  let ba = await db.get(aa);
  response.send(playerDd(ba));
});

app.put("/players/:playerId/", async (request, response) => {
  let { playerId } = request.params;
  let { playerName } = request.body;
  let as = `UPDATE player_details SET player_name='${playerName}' WHERE player_id=${playerId};`;
  let bs = await db.run(as);
  response.send("Player Details Updated");
});

app.get("/matches/:matchId/", async (request, response) => {
  let { matchId } = request.params;
  let aw = `SELECT * FROM match_details WHERE match_id=${matchId};`;
  let bw = await db.get(aw);
  response.send(matchDd(bw));
});

app.get("/players/:playerId/matches/", async (request, response) => {
  let { playerId } = request.params;
  let ae = `SELECT * FROM player_match_score NATURAL JOIN match_details WHERE player_id=${playerId};`;
  let be = await db.all(ae);
  response.send(be.map((e) => matchDd(e)));
});

app.get("/matches/:matchId/players", async (request, response) => {
  let { matchId } = request.params;
  let ak = `SELECT * FROM player_match_score NATURAL JOIN player_details WHERE match_id=${matchId};`;
  let bk = await db.all(ak);
  response.send(bk.map((e) => playerDd(e)));
});

app.get("/players/:playerId/playerScores/", async (request, response) => {
  let { playerId } = request.params;
  let af = `SELECT player_id AS playerId,
  player_name AS playerName,
  SUM(score) AS totalScore,
  SUM(fours) AS totalFours,
  SUM(sixes) AS totalSixes
    FROM player_match_score NATURAL JOIN player_details WHERE player_id=${playerId};`;
  let bf = await db.get(af);
  response.send(bf);
});

module.exports = app;
