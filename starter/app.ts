// zmienna dla energii i alias dla ruchu
const maxEnergy: number = 10;
type Direction = "left" | "right";

// interfejs i alias dla pokoji
type Items = "card" | "fuse";
interface room {
  name: string;
  description: string;
  item?: Items;
}

// interfejs i alias dla gracza
type Gamestatus = "in progress" | "win" | "lost";
interface Player {
  roomid: number;
  energy: number;
  items: Items[];

  powerOn: boolean;
  status: Gamestatus;
}
let player: Player;

//pokoje
const rooms: room[] = [
  {
    name: "Recepcja",
    description:
      "Rozgladasz sie po lekko zakurzonym pomieszczeniu, biuro jak bioro",
    item: "card",
  },
  {
    name: "Magazyn",
    description:
      "Rozglądasz sie po magazynie, Widzisz dużo półek, regałów i lużno porozrzucanych rzeczy",
    item: "fuse",
  },
  {
    name: "Serwerownia",
    description:
      "Rozglądasz sie po serwerownu, Skąd szkoła miała tyle pieniędzy na tyle serwerów, są tu rzędy serwerów a na końcu pomieszczenia skrzynka zasilająca",
  },
  {
    name: "Wyjście",
    description:
      "Wyjście z serwerowni, Duze stalowe drzwi zamykane na kartę, nic ich siłą nie ruszy",
  },
];

// mewssage box w html
function htmltext(id: string, text: string): void {
  document.getElementById(id)!.textContent = text;
}

function roomdatareturn(): room {
  return rooms[player.roomid];
}

function buttonblock(): void {
  for (const buttons of document.querySelectorAll("button")) {
    if (buttons.id !== "restart") {
      buttons.disabled = player.status !== "in progress";
    }
  }
}

function updatePage(): void {
  htmltext("room", "Nazwa pokoju: " + roomdatareturn().name);
  htmltext("description", checkitout());
  htmltext("energy", "Energia: " + player.energy);
  htmltext(
    "items",
    "Zebrane przedmioty: " + (player.items.join(" | ") || "nic zes nie zebral"),
  );
  htmltext(
    "power",
    "Status energii: " + (player.powerOn ? "Włączina" : "wyłączona"),
  );
  htmltext("game-state", "Status gry: " + player.status);

  document.querySelectorAll("#map > div").forEach((box, currentroomF) => {
    box.classList.toggle("active", currentroomF === player.roomid);
  });

  buttonblock();
}

//-----------------------

//kod gry

//room chceck czy ma item
function Itemsinroom(): Items | undefined {
  const iteminroom = roomdatareturn().item;

  if (!iteminroom || player.items.includes(iteminroom)) return undefined;
  if (iteminroom === "fuse" && player.powerOn) return undefined;

  return iteminroom;
}

// rozejrzyj()
function checkitout(): string {
  const currentroom = roomdatareturn();
  const iteminroom = Itemsinroom();
  let hint: string = "";

  if (iteminroom === "card") {
    hint = "Na biurku lezy karta. Możesz ja zabrać";
    return currentroom.description + " " + hint;
  }

  if (iteminroom === "fuse") {
    hint = "Tu leży bezpiecznik. Zabierz go pysiaku";
    return currentroom.description + " " + hint;
  }

  if (currentroom.item) {
    hint = "Nic już tu nie ma do zebrania.";
    return currentroom.description + " " + hint;
  }
  if (currentroom.name === "Serwerownia") {
    if (player.powerOn) {
      hint = "Serwery już działają.";
    } else if (player.items.includes("fuse")) {
      hint = "Masz bezpiecznik. Możesz naprawić zasilanie.";
    } else {
      hint = "W skrzynce brakuje bezpiecznika.";
    }
    return currentroom.description + " " + hint;
  }

  if (currentroom.name === "Wyjście") {
    if (player.status === "win") {
      hint = "Drzwi są otwarte";
    } else if (!player.powerOn) {
      hint = "Nie ma zasilania dla karty";
    } else if (!player.items.includes("card")) {
      hint = "Potrzebuejsz karty dostepu";
    } else {
      hint = "Wszystk działa, mozesz otworzyć drzwi";
    }
    return currentroom.description + " " + hint;
  }

  return "";
}

function endTurn(): void {
  player.energy--;
  if (player.energy === 0 && player.status === "in progress") {
    player.status = "lost";
    htmltext("message", "przegrales gre, zresetuj zeby grac dalej");
  }
  updatePage();
}

function startGame(): void {
  player = {
    roomid: 0,
    energy: maxEnergy,
    items: [],
    powerOn: false,
    status: "in progress",
  };
  htmltext(
    "message",
    "Start gry: masz 10 sztuk energii, znajdz wyjscie z tej placowki",
  );
  updatePage();
}

function move(direction: Direction): void {
  const proggres: number = direction === "left" ? -1 : 1;
  const nextRoom: number = player.roomid + proggres;

  if (nextRoom < 0 || nextRoom >= rooms.length) {
    htmltext("message", "jest tutaj sciana");
    return;
  }
  player.roomid = nextRoom;
  htmltext("message", "Wszedles do: " + roomdatareturn().name);
  endTurn();
}

function takeItem(item: Items): void {
  if (Itemsinroom() !== item) {
    htmltext(
      "message",
      item === "card" ? "Nie ma tu karty." : "Nie ma tu bezpiecznika.",
    );
    return;
  }

  player.items.push(item);
  htmltext(
    "message",
    item === "card" ? "Zabrałeś kartę." : "Zabrałeś bezpiecznik.",
  );
  endTurn();
}

//naprawa drzwii
function repairPower(): void {
  if (
    roomdatareturn().name !== "Serwerownia" ||
    !player.items.includes("fuse")
  ) {
    htmltext("message", "żeby naprawić serwerownie trzeba bezpeicznika");
    return;
  }
  player.items = player.items.filter((item) => item !== "fuse");
  player.powerOn = true;
  htmltext("message", "udalo ci sie przywrocic zasilanie :3");
  endTurn();
}

// otwieranie drzwii
function opendoor(): void {
  if (roomdatareturn().name !== "Wyjście") {
    htmltext("message", "Nawet nie jestes przy wyjsciu");
    return;
  }

  if (!player.powerOn) {
    htmltext("message", "Brakuje zasilania");
    return;
  }

  if (!player.items.includes("card")) {
    htmltext("message", "Nie masz karty zeby otworzyc te drzwii");
    return;
  }

  player.status = "win";
  endTurn();
  htmltext("message", "Wygrales Jupiii");
}

// button call
function buttoncall(id: string, action: () => void): void {
  document.getElementById(id)!.addEventListener("click", action);
}

buttoncall("left", () => move("left"));
buttoncall("right", () => move("right"));
buttoncall("Checkoutitout", () => htmltext("message", checkitout()));
buttoncall("card", () => takeItem("card"));
buttoncall("fuse", () => takeItem("fuse"));
buttoncall("repair", repairPower);
buttoncall("exit", opendoor);
buttoncall("restart", startGame);

startGame();

/*

⠀⢸⠂⠀⠀⠀⠘⣧⠀⠀⣟⠛⠲⢤⡀⠀⠀⣰⠏⠀⠀⠀⠀⠀⢹⡀
⠀⡿⠀⠀⠀⠀⠀⠈⢷⡀⢻⡀⠀⠀⠙⢦⣰⠏⠀⠀⠀⠀⠀⠀⢸⠀
⠀⡇⠀⠀⠀⠀⠀⠀⢀⣻⠞⠛⠀⠀⠀⠀⠻⠀⠀⠀⠀⠀⠀⠀⢸⠀
⠀⡇⠀⠀⠀⠀⠀⠀⠛⠓⠒⠓⠓⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⠀
⠀⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣸⠀
⠀⢿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣀⣀⣀⣀⠀⠀⢀⡟⠀
⠀⠘⣇⠀⠘⣿⠋⢹⠛⣿⡇⠀⠀⠀⠀⣿⣿⡇⠀⢳⠉⠀⣠⡾⠁⠀
⣦⣤⣽⣆⢀⡇⠀⢸⡇⣾⡇⠀⠀⠀⠀⣿⣿⡷⠀⢸⡇⠐⠛⠛⣿⠀
⠹⣦⠀⠀⠸⡇⠀⠸⣿⡿⠁⢀⡀⠀⠀⠿⠿⠃⠀⢸⠇⠀⢀⡾⠁⠀
⠀⠈⡿⢠⢶⣡⡄⠀⠀⠀⠀⠉⠁⠀⠀⠀⠀⠀⣴⣧⠆⠀⢻⡄⠀⠀
⠀⢸⠃⠀⠘⠉⠀⠀⠀⠠⣄⡴⠲⠶⠴⠃⠀⠀⠀⠉⡀⠀⠀⢻⡄⠀
⠀⠘⠒⠒⠻⢦⣄⡀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣀⣤⠞⠛⠒⠛⠋⠁⠀
⠀⠀⠀⠀⠀⠀⠸⣟⠓⠒⠂⠀⠀⠀⠀⠀⠈⢷⡀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠙⣦⠀⠀⠀⠀⠀⠀⠀⠀⠈⢷⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⣼⣃⡀⠀⠀⠀⠀⠀⠀⠀⠀⠘⣆⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠉⣹⠃⠀⠀⠀⠀⠀⠀⠀⠀⠀⢻⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⡿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⡆⠀⠀⠀⠀⠀

*/
