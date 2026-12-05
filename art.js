"use strict";
const GEOMETRY = {
  "size": {
    "width": 374,
    "height": 238
  },
  "logicalUnit": "pixel",
  "layers": [
    "cafeteria_back.png",
    "diners",
    "cafeteria_table_front.png",
    "cafeteria_stations.png",
    "foregroundActors",
    "feedback"
  ],
  "seats": [
    {
      "id": 1,
      "x": 80,
      "seatedFootY": 139,
      "wipeStandX": 73,
      "wipeStandY": 177,
      "spillCenterY": 139
    },
    {
      "id": 2,
      "x": 117,
      "seatedFootY": 139,
      "wipeStandX": 110,
      "wipeStandY": 177,
      "spillCenterY": 139
    },
    {
      "id": 3,
      "x": 154,
      "seatedFootY": 139,
      "wipeStandX": 147,
      "wipeStandY": 177,
      "spillCenterY": 139
    },
    {
      "id": 4,
      "x": 191,
      "seatedFootY": 139,
      "wipeStandX": 184,
      "wipeStandY": 177,
      "spillCenterY": 139
    },
    {
      "id": 5,
      "x": 228,
      "seatedFootY": 139,
      "wipeStandX": 221,
      "wipeStandY": 177,
      "spillCenterY": 139
    }
  ],
  "stations": {
    "milk": {
      "x": 268,
      "y": 157,
      "standX": 254,
      "standY": 194
    },
    "food": {
      "x": 313,
      "y": 157,
      "standX": 287,
      "standY": 197
    },
    "dishes": {
      "x": 356,
      "y": 155
    }
  },
  "cartAwayLayer": "cafeteria_stations_without_food.png",
  "routes": {
    "entryX": -16,
    "queueFrontX": 48,
    "queueFootY": 164,
    "walkPastTableY": 181,
    "staffStartX": 183,
    "staffStartY": 201,
    "exitX": 408
  }
};
const ATLAS = {
  "cell": {
    "w": 32,
    "h": 32
  },
  "columns": 6,
  "origin": "top-left",
  "direction": "right",
  "pivot": {
    "x": 16,
    "y": 30
  },
  "gridPadding": 0,
  "sprites": {
    "cook_mint": {
      "file": "assets/sprites/cook_mint.png",
      "label": "민트 앞치마 조리원",
      "role": "cook",
      "rows": {
        "idle": {
          "row": 0,
          "frames": 4,
          "fps": 3,
          "loop": true
        },
        "run": {
          "row": 1,
          "frames": 6,
          "fps": 14,
          "loop": true
        },
        "wipe": {
          "row": 2,
          "frames": 6,
          "fps": 12,
          "loop": false
        },
        "milk_fold": {
          "row": 3,
          "frames": 6,
          "fps": 12,
          "loop": false
        },
        "push_cart": {
          "row": 4,
          "frames": 6,
          "fps": 10,
          "loop": true
        },
        "sweep": {
          "row": 5,
          "frames": 6,
          "fps": 10,
          "loop": true
        },
        "sort": {
          "row": 6,
          "frames": 4,
          "fps": 9,
          "loop": false
        },
        "celebrate": {
          "row": 7,
          "frames": 4,
          "fps": 8,
          "loop": false
        }
      }
    },
    "cook_orange": {
      "file": "assets/sprites/cook_orange.png",
      "label": "주황 앞치마 조리원",
      "role": "cook",
      "rows": {
        "idle": {
          "row": 0,
          "frames": 4,
          "fps": 3,
          "loop": true
        },
        "run": {
          "row": 1,
          "frames": 6,
          "fps": 14,
          "loop": true
        },
        "wipe": {
          "row": 2,
          "frames": 6,
          "fps": 12,
          "loop": false
        },
        "milk_fold": {
          "row": 3,
          "frames": 6,
          "fps": 12,
          "loop": false
        },
        "push_cart": {
          "row": 4,
          "frames": 6,
          "fps": 10,
          "loop": true
        },
        "sweep": {
          "row": 5,
          "frames": 6,
          "fps": 10,
          "loop": true
        },
        "sort": {
          "row": 6,
          "frames": 4,
          "fps": 9,
          "loop": false
        },
        "celebrate": {
          "row": 7,
          "frames": 4,
          "fps": 8,
          "loop": false
        }
      }
    },
    "cook_blue": {
      "file": "assets/sprites/cook_blue.png",
      "label": "파랑 앞치마 조리원",
      "role": "cook",
      "rows": {
        "idle": {
          "row": 0,
          "frames": 4,
          "fps": 3,
          "loop": true
        },
        "run": {
          "row": 1,
          "frames": 6,
          "fps": 14,
          "loop": true
        },
        "wipe": {
          "row": 2,
          "frames": 6,
          "fps": 12,
          "loop": false
        },
        "milk_fold": {
          "row": 3,
          "frames": 6,
          "fps": 12,
          "loop": false
        },
        "push_cart": {
          "row": 4,
          "frames": 6,
          "fps": 10,
          "loop": true
        },
        "sweep": {
          "row": 5,
          "frames": 6,
          "fps": 10,
          "loop": true
        },
        "sort": {
          "row": 6,
          "frames": 4,
          "fps": 9,
          "loop": false
        },
        "celebrate": {
          "row": 7,
          "frames": 4,
          "fps": 8,
          "loop": false
        }
      }
    },
    "student_ribbon": {
      "file": "assets/sprites/student_ribbon.png",
      "label": "노랑 리본 학생",
      "role": "student",
      "rows": {
        "walk_tray": {
          "row": 0,
          "frames": 6,
          "fps": 11,
          "loop": true
        },
        "eat": {
          "row": 1,
          "frames": 6,
          "fps": 7,
          "loop": true
        },
        "wait_calm": {
          "row": 2,
          "frames": 4,
          "fps": 4,
          "loop": true
        },
        "wait_tired": {
          "row": 3,
          "frames": 4,
          "fps": 4,
          "loop": true
        },
        "wait_grumpy": {
          "row": 4,
          "frames": 4,
          "fps": 5,
          "loop": true
        },
        "milk_raw": {
          "row": 5,
          "frames": 4,
          "fps": 10,
          "loop": false
        },
        "milk_fold": {
          "row": 6,
          "frames": 6,
          "fps": 12,
          "loop": false
        },
        "dump_food": {
          "row": 7,
          "frames": 4,
          "fps": 9,
          "loop": false
        },
        "return_dish": {
          "row": 8,
          "frames": 4,
          "fps": 10,
          "loop": false
        },
        "walk_empty": {
          "row": 9,
          "frames": 6,
          "fps": 11,
          "loop": true
        }
      }
    },
    "student_glasses": {
      "file": "assets/sprites/student_glasses.png",
      "label": "보라 안경 학생",
      "role": "student",
      "rows": {
        "walk_tray": {
          "row": 0,
          "frames": 6,
          "fps": 11,
          "loop": true
        },
        "eat": {
          "row": 1,
          "frames": 6,
          "fps": 7,
          "loop": true
        },
        "wait_calm": {
          "row": 2,
          "frames": 4,
          "fps": 4,
          "loop": true
        },
        "wait_tired": {
          "row": 3,
          "frames": 4,
          "fps": 4,
          "loop": true
        },
        "wait_grumpy": {
          "row": 4,
          "frames": 4,
          "fps": 5,
          "loop": true
        },
        "milk_raw": {
          "row": 5,
          "frames": 4,
          "fps": 10,
          "loop": false
        },
        "milk_fold": {
          "row": 6,
          "frames": 6,
          "fps": 12,
          "loop": false
        },
        "dump_food": {
          "row": 7,
          "frames": 4,
          "fps": 9,
          "loop": false
        },
        "return_dish": {
          "row": 8,
          "frames": 4,
          "fps": 10,
          "loop": false
        },
        "walk_empty": {
          "row": 9,
          "frames": 6,
          "fps": 11,
          "loop": true
        }
      }
    },
    "student_sports": {
      "file": "assets/sprites/student_sports.png",
      "label": "초록 체육복 학생",
      "role": "student",
      "rows": {
        "walk_tray": {
          "row": 0,
          "frames": 6,
          "fps": 11,
          "loop": true
        },
        "eat": {
          "row": 1,
          "frames": 6,
          "fps": 7,
          "loop": true
        },
        "wait_calm": {
          "row": 2,
          "frames": 4,
          "fps": 4,
          "loop": true
        },
        "wait_tired": {
          "row": 3,
          "frames": 4,
          "fps": 4,
          "loop": true
        },
        "wait_grumpy": {
          "row": 4,
          "frames": 4,
          "fps": 5,
          "loop": true
        },
        "milk_raw": {
          "row": 5,
          "frames": 4,
          "fps": 10,
          "loop": false
        },
        "milk_fold": {
          "row": 6,
          "frames": 6,
          "fps": 12,
          "loop": false
        },
        "dump_food": {
          "row": 7,
          "frames": 4,
          "fps": 9,
          "loop": false
        },
        "return_dish": {
          "row": 8,
          "frames": 4,
          "fps": 10,
          "loop": false
        },
        "walk_empty": {
          "row": 9,
          "frames": 6,
          "fps": 11,
          "loop": true
        }
      }
    },
    "student_hoodie": {
      "file": "assets/sprites/student_hoodie.png",
      "label": "빨강 후드 학생",
      "role": "student",
      "rows": {
        "walk_tray": {
          "row": 0,
          "frames": 6,
          "fps": 11,
          "loop": true
        },
        "eat": {
          "row": 1,
          "frames": 6,
          "fps": 7,
          "loop": true
        },
        "wait_calm": {
          "row": 2,
          "frames": 4,
          "fps": 4,
          "loop": true
        },
        "wait_tired": {
          "row": 3,
          "frames": 4,
          "fps": 4,
          "loop": true
        },
        "wait_grumpy": {
          "row": 4,
          "frames": 4,
          "fps": 5,
          "loop": true
        },
        "milk_raw": {
          "row": 5,
          "frames": 4,
          "fps": 10,
          "loop": false
        },
        "milk_fold": {
          "row": 6,
          "frames": 6,
          "fps": 12,
          "loop": false
        },
        "dump_food": {
          "row": 7,
          "frames": 4,
          "fps": 9,
          "loop": false
        },
        "return_dish": {
          "row": 8,
          "frames": 4,
          "fps": 10,
          "loop": false
        },
        "walk_empty": {
          "row": 9,
          "frames": 6,
          "fps": 11,
          "loop": true
        }
      }
    }
  }
};

const $ = id => document.getElementById(id);
const room = $("room");
const pen = room.getContext("2d");
pen.imageSmoothingEnabled = false;
const {width: W, height: H} = GEOMETRY.size;
const SEAT_X = GEOMETRY.seats.map(seat => seat.x);
const STATIONS = GEOMETRY.stations;
const ROUTE = GEOMETRY.routes;
const STUDENTS = ["student_ribbon", "student_glasses", "student_sports", "student_hoodie"];
const CREW = ["cook_mint", "cook_orange", "cook_blue"];
const sceneNames = ["cafeteria_back", "cafeteria_table_front", "cafeteria_stations", "cafeteria_stations_without_food"];
const iconNames = ["milk", "flat", "cart", "dish", "spill", "star", "tray", "spoon", "sticks", "plate", "bowl"];
const images = {};
let artReady = false;

function loadArt() {
  const files = [
    ...sceneNames.concat(iconNames).map(name => [name, "assets/scene/" + name + ".png"]),
    ...Object.entries(ATLAS.sprites).map(([name, data]) => [name, data.file]),
  ];
  return Promise.all(files.map(([name, src]) => new Promise((resolve, reject) => {
    const image = new Image();
    images[name] = image;
    image.onload = resolve;
    image.onerror = () => reject(new Error("이미지를 불러오지 못했어요: " + src));
    image.src = src;
  }))).then(() => { artReady = true; });
}
function iconNode(key) {
  const img = document.createElement("img");
  img.className = "icon";
  img.alt = "";
  img.src = "assets/scene/" + key + ".png";
  img.draggable = false;
  return img;
}
function label(value, x, y, color = "#fff4cc", size = 11) {
  pen.font = "900 " + size + "px system-ui, sans-serif";
  pen.textAlign = "center";
  pen.strokeStyle = "#2b1b35";
  pen.lineWidth = 3;
  pen.strokeText(value, x, y);
  pen.fillStyle = color;
  pen.fillText(value, x, y);
}
function picture(key, x, y, size = 24) {
  pen.drawImage(images[key], Math.round(x - size / 2), Math.round(y - size / 2), size, size);
}
function actor(key, action, x, y, tm, scale = 1.35, facing = 1) {
  const row = ATLAS.sprites[key].rows[action];
  const size = Math.round(32 * scale);
  const frame = Math.max(0, Math.floor(tm * row.fps));
  const pos = row.loop ? frame % row.frames : Math.min(row.frames - 1, frame);
  pen.save();
  pen.translate(Math.round(x), Math.round(y));
  if (facing === -1) pen.scale(-1, 1);
  pen.drawImage(images[key], pos * 32, row.row * 32, 32, 32, -Math.floor(size / 2), -Math.round(size * 30 / 32), size, size);
  pen.restore();
}
function studentLook(student, time) {
  const variant = STUDENTS[student.variant % STUDENTS.length];
  const stationEvent = student.stationAction;
  if (stationEvent && time < student.stationUntil) return [variant, stationEvent, .46 - (student.stationUntil-time)];
  let action = "walk_tray";
  if (student.mode === "wait" && !student.moving) {
    action = student.wait >= 9 ? "wait_grumpy" : student.wait >= 4 ? "wait_tired" : "wait_calm";
  } else if (student.mode === "leave" && student.delivered) {
    action = "walk_empty";
  }
  return [variant, action, time];
}
function draw(t) {
  if (!artReady) return;
  const demo = state.phase === "intro";
  const sweeping = state.phase === "sweep";
  const time = demo ? t : sweeping ? state.sweepTime : state.time;
  pen.drawImage(images.cafeteria_back,0,0);
  if (demo) {
    [0, 2, 3, 4].forEach((i, v) => actor(STUDENTS[v], "eat", SEAT_X[i], 139, time + i / 8));
  } else {
    for (const s of state.students) {
      if (s.mode === "eat") actor(STUDENTS[s.variant], "eat", s.x, 139, time + s.id / 11);
    }
  }
  pen.drawImage(images.cafeteria_table_front,0,0);
  for (const [i,x] of SEAT_X.entries()) {
    const seat = state.seats[i];
    if (demo ? i !== 1 : seat.student?.mode === "eat") picture("tray", x, 136, 22);
    if (demo ? i === 1 : seat.dirty) picture("spill", x, 135, 24);
    if (seat.spark > 0) picture("star", x, 116, 18);
  }
  const cartMoving = state.job?.kind === "food" && state.job.stage !== "approach";
  pen.drawImage(images[cartMoving ? "cafeteria_stations_without_food" : "cafeteria_stations"],0,0);
  if (demo) {
    actor("student_ribbon", "wait_tired", 43, 164, time, 1.2);
    actor("student_hoodie", "wait_grumpy", 22, 165, time, 1.2);
    label("!", 23, 128, "#ff9471", 15);
    actor("cook_mint", "run", 163+Math.sin(time*2)*24, 202, time, 1.65);
  } else {
    const waiting = state.students.filter(s=>s.mode==="wait");
    for (const s of state.students) {
      if(s.mode==="wait"||s.mode==="eat") continue;
      const [key, look, frame] = studentLook(s,time);
      actor(key, look, s.x, s.mode==="leave"?178:167, frame, 1.15);
    }
    for (const s of waiting.slice(0,3).reverse()){
      const [key, look, frame] = studentLook(s,time);
      actor(key, look, s.x, ROUTE.queueFootY, frame, 1.12);
      if(s.wait>=4) label(s.wait>=9?"!!":"!",s.x,131,s.wait>=9?"#ff916f":"#ffdb68",12);
    }
    if (waiting.length>3) label("+"+(waiting.length-3),25,112,"#ffe495",12);
    if (sweeping && time > 1.05) {
      for (const [i,key] of CREW.entries()) {
        const x = 50+i*104+(time-1.05)*21+Math.sin(time*7+i)*9;
        actor(key,"sweep",x,201+i%2*9,time,1.65);
        picture("star",x+24,198+i%2*9,16);
      }
    } else if (!sweeping && state.phase === "playing") {
      const worker = state.worker, job = state.job;
      const action = state.folding ? "milk_fold" : cartMoving ? "push_cart" : job?.stage === "wipe" ? "wipe" : worker.moving ? "run" : "idle";
      const frame = state.folding ? .48-state.folding.left : job?.stage==="wipe" ? .5-job.time : time;
      actor("cook_mint",action,worker.x,worker.y,frame,1.65,worker.direction);
      if(cartMoving) picture("cart",worker.x+worker.direction*25,worker.y-11,28);
    }
  }
  for (const drop of state.drops) {
    const p = 1-drop.left/.34;
    picture(drop.key,drop.from+(STATIONS.milk.x-drop.from)*p,138-Math.sin(Math.PI*p)*17,16);
  }
  for (const f of state.effects) label(f.label,f.x,f.y-(f.life-f.left)*26,"#9dffc7",14);
}
