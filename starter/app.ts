// obiekty i zmienne
const maxEnergy: number = 10;
type Direction = "left" | "right";

// interfejs i alias dla pokoji
type Items = "card" | "fuse";
interface room
{
name: string;
description: string;
item?: Items;
}

// interfejs i alias dla gracza
type Gamestatus = "in progress" | "win" | "lost";
interface Player 
{
  roomid: number;
  energy: number;
  items: Items[];

  powerOn: boolean;
  status: Gamestatus;
}
let player: Player;

// zmienna z pokojami
const rooms: room[] = 
[
  { name: "Recepcja", description: "Rozgladasz sie po lekko zakurzonym pomieszczeniu, biuro jak bioro", item: "card" },
  { name: "Magazyn", description: "Rozglądasz sie po magazynie, Widzisz dużo półek, regałów i lużno porozrzucanych rzeczy", item: "fuse" },
  { name: "Serwerownia", description: "Rozglądasz sie po serwerownu, Skąd szkoła miała tyle pieniędzy na tyle serwerów, są tu rzędy serwerów a na końcu pomieszczenia skrzynka zasilająca" },
  { name: "Wyjście", description: "Wyjście z serwerowni, Duze stalowe drzwi zamykane na kartę, nic ich siłą nie ruszy" }
];
// kod uniwersalny i wielo funkcyjnny :3


function htmltext(id: string , text: string): void
 {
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


function Itemsinroom(): Items | undefined {
  const iteminroom = roomdatareturn().item;

  if (!iteminroom || player.items.includes(iteminroom)) return undefined;
  if (iteminroom === "fuse" && player.powerOn) return undefined;

  return iteminroom;
}


function lookAround(): string {
  const currentroom = roomdatareturn();
  const iteminroom = Itemsinroom();
  let hint : string = "";

  if (iteminroom === "card")
     {
    hint = "Na biurku leży karta. Możesz ją zabrać.";
     return currentroom.description + " " + hint;
   } 

  if (iteminroom === "fuse") {
    hint = "Na półce leży bezpiecznik. Możesz go zabrać.";
      return currentroom.description + " " + hint;
  } 
  
  if (currentroom.item) {
    hint = "Nic już tu nie ma do zebrania.";
    return currentroom.description + " " + hint;

  }
  if (currentroom.name === "Serwerownia") {
    if (player.powerOn) {hint = "Serwery już działają.";}
    else if (player.items.includes("fuse"))
    {hint = "Masz bezpiecznik. Możesz naprawić zasilanie.";}
    else {hint = "W skrzynce brakuje bezpiecznika.";}
    return currentroom.description + " " + hint;
  } 

 if (currentroom.name === "Wyjście") {
    if (player.status === "win") {hint = "Drzwi są otwarte.";}
    else if (!player.powerOn) {hint = "Czytnik kart nie ma zasilania.";}
    else if (!player.items.includes("card")) {hint = "Potrzebujesz karty dostępu.";}
    else{ hint = "Czytnik działa. Możesz otworzyć drzwi.";}
      return currentroom.description + " " + hint;
  }
  
        return "";
}


function updatePage(): void 
{
  const map: string[] = rooms.map((room, index) =>
    index === player.roomid ? "[" + room.name + "]" : room.name
  );

  htmltext("room", "Nazwa pokoju: " + roomdatareturn().name);
  htmltext("description", lookAround());
  htmltext("energy", "Energia: " + player.energy);
  htmltext("items", "Zebrane przedmioty: " + (player.items.join(" | ") || "nic zes nie zebral"));
  htmltext("power", "Status energii: " + (player.powerOn ? "Włączina" : "wyłączona"));
  htmltext("game-state", "Status gry: " + player.status)

  
  htmltext("map", map.join(" → "));

  buttonblock();
}


function endTurn(): void 
{
  player.energy--;
  if (player.energy === 0 && player.status === "in progress") 
    {
    player.status = "lost";
     htmltext("message" , "przegrales gre, zresetuj zeby grac dalej")
  }
  updatePage();
}



// glowny kod 



function startGame(): void {
  player = { roomid: 0, energy: maxEnergy, items: [], powerOn: false, status: "in progress" };
  htmltext("message" , "Początek gry. masz 10 sztuk energii, musisz otworzyc drzwii i uciec z tej przekletej szkoly");
  updatePage();
  
}

function move(direction: Direction): void 
{
  const proggres: number = direction === "left" ? -1 : 1;
  const nextRoom: number = player.roomid + proggres;

  if (nextRoom < 0 || nextRoom >= rooms.length)
     {
    htmltext("message" , "jest tutaj sciana.");
    return;
  }
  player.roomid = nextRoom;
  htmltext("message", "Wszedles do: " + roomdatareturn().name);
}


function takeItem(item: Items): void 
{
  if (Itemsinroom() !== item) {
    htmltext("message", item === "card" ? "Nie ma tu karty." : "Nie ma tu bezpiecznika.");
    return;
  }

  player.items.push(item);
  htmltext("message", item === "card" ? "Zabrałeś kartę." : "Zabrałeś bezpiecznik.");
  endTurn();
}


function repairPower(): void {
  if (roomdatareturn().name !== "Server Room" || !player.items.includes("fuse")) 
    {
    htmltext("message" ,"To repair the power, use a fuse in the server room.");
    return;
  }
  player.items = player.items.filter(item => item !== "fuse");
  player.powerOn = true;
htmltext("message" ,"udalo ci sie przywrocic zasilanie :3");
  endTurn();
}

function openExit(): void {
  if (roomdatareturn().name !== "Exit" || !player.items.includes("card") || !player.powerOn) 
    {
    htmltext("message" ,"brakuje ci karty zeby wyjsc");
    return;
  }

   if (roomdatareturn().name !== "Exit" || !player.powerOn) 
    {
    htmltext("message" ,"brakuje ci zasilania zeby wyjsc");
    return;
  }
  player.status = "win";
  endTurn();
  htmltext("message" ,"Wygrales Jupiii");
}