"use strict";
$(document).ready(init);

var ctx;
var roadLeft;
var roadRight;
var lineOffset = 0;
var playerCarImage = new Image();
var enemyCarImage = new Image();
var volume = 0.2;
var engineSound = new Audio();
engineSound.loop = true;
engineSound.volume = volume;
var crashSoundShort = new Audio();
crashSoundShort.volume = volume + 0.2;
var crashSoundLong = new Audio();
crashSoundLong.volume = volume + 0.2;
var idleSound = new Audio();
idleSound.loop = true;
idleSound.volume = volume;
const carWidth = 100;
const carHeight = 200;
const hitboxOffsetX = 12;
const hitboxOffsetY = 20;
const hitboxWidth = carWidth - hitboxOffsetX * 2;
const hitboxHeight = carHeight - hitboxOffsetY * 2;
const enemyHitboxOffsetX = hitboxOffsetX + 2;
var playerCar = {};
var enemyCars = [];
var facing = "";
var isMoving = false;
var playerCarSpeed = 0;
var enemyCarSpeed = 5;
const TIME_PER_FRAME = 33;
var enemyCarCount = 5;
const KEY_W = 87;
const KEY_A = 65;
const KEY_S = 83;
const KEY_D = 68;
var moveUp = false;
var moveDown = false;
var moveLeft = false;
var moveRight = false;
var points = 0;
var highscore = Number(localStorage.getItem("highscore")) || 0;
var scoreX = 20;
var scoreY = 40;
var collision = false;
var loopInterval;
var gameStarted = false;
var paused = false;
var lives = 3;

function init(){
    // Ritar ut en canvas
    ctx = $("#myCanvas")[0].getContext("2d");

    setCanvas();
    $(window).resize(setCanvas); // Gör så att canvasen fyller hela skärmen även när man ändrar storlek på fönstret

    // Laddar in bilderna för spelaren och fienderna och alla ljud
    playerCarImage.src = "img/carSprite.png";
    enemyCarImage.src = "img/carSprite.png";
    engineSound.src = "sound/motor.mp3";
    crashSoundLong.src = "sound/krock.mp3";
    crashSoundShort.src = "sound/krock-kort.mp3"
    idleSound.src = "sound/tomgang.mp3";

    // Skapar fiendebilarna och placerar ut dem på slumpmässiga positioner
    for (var i = 0; i < enemyCarCount; i++) {
        enemyCars.push({
            x: Math.random() * (roadRight - roadLeft - carWidth) + roadLeft,
            y: i * -250
        });
        resetEnemyCar(i);
    }

    // Hanterar knapptryck för att styra bilen
    $(document).keydown(keyDownHandler);
    $(document).keyup(keyUpHandler);

    points = 0;
}

function setCanvas(){
    // Bestämmer storleken på canvasen
    ctx.canvas.width = $(window).width();
    ctx.canvas.height = $(window).height();
    if (ctx.canvas.width <= 900) {
        roadLeft = ctx.canvas.width * 0.15;
        roadRight = ctx.canvas.width * 0.85;
    } else {
        roadLeft = ctx.canvas.width / 4;
        roadRight = ctx.canvas.width * 3 / 4;
    }
    playerCar.x = ctx.canvas.width / 2 - carWidth / 2;
    playerCar.y = ctx.canvas.height - carHeight - 20;
    drawBackground();
    if (!gameStarted) {
        drawStartScreen();
    }
    if (paused) {
        drawPauseScreen();
    }
}

function drawBackground(){

    // Ritar i bakgrunden med en väg i mitten och gräs på sidorna
    ctx.fillStyle = "#2b8332";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = "#727070";
    ctx.fillRect(roadLeft, 0, roadRight - roadLeft, ctx.canvas.height);

    ctx.fillStyle = "#ffffff"

    // Ritar mittlinje och kantlinjer på vägen
    ctx.fillRect(roadLeft + 10, 0, 15, ctx.canvas.height);
    ctx.fillRect(roadRight - 25, 0, 15, ctx.canvas.height);
    ctx.fillRect(ctx.canvas.width / 2 - 5, 0, 10, ctx.canvas.height)
    var roadWidth = roadRight - roadLeft;
    var leftDivider = roadLeft + roadWidth / 4;
    var rightDivider = roadLeft + roadWidth * 3 / 4;
    for (var y = lineOffset - 60; y < ctx.canvas.height; y += 60){
        ctx.fillRect(leftDivider - 2, y, 4, 30);
        ctx.fillRect(rightDivider - 2, y, 4, 30)
    }

}

function drawStartScreen(){
    if (ctx.canvas.width < 900) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(ctx.canvas.width / 2 - 140, ctx.canvas.height / 2 - 85, 280, 200);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 16px Arial";
        ctx.fillText("Välkommen till GTA 7!", ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 - 55);
        ctx.fillText("Tryck ENTER för att börja", ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 - 25);
        ctx.fillText("Använd WASD för att spela", ctx.canvas.width / 2 - 120, ctx.canvas.height / 2);
        ctx.fillText("Ha ljud för bästa upplevelse", ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 + 25);
        ctx.fillText("R = rensa highscore", ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 + 50);
        ctx.fillText("Pil upp = Höj volym", ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 + 75);
        ctx.fillText("Pil ner = Sänk volym", ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 + 100);
    } else {
        ctx.fillStyle = "#000000";
        ctx.fillRect(ctx.canvas.width / 2 - 180, ctx.canvas.height / 2 - 50, 360, 200);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 22px Arial";
        ctx.fillText("Välkommen till GTA 7!", ctx.canvas.width / 2 - 150, ctx.canvas.height / 2 + -15);
        ctx.fillText("Tryck ENTER för att börja", ctx.canvas.width / 2 - 150, ctx.canvas.height / 2 + 10);
        ctx.fillText("Använd WASD för att spela", ctx.canvas.width / 2 - 150, ctx.canvas.height / 2 + 35);
        ctx.fillText("Ha ljud för bästa upplevelse", ctx.canvas.width / 2 - 150, ctx.canvas.height / 2 + 60);
        ctx.fillText("R = rensa highscore", ctx.canvas.width / 2 - 150, ctx.canvas.height / 2 + 85);
        ctx.fillText("Pil upp = Höj volym", ctx.canvas.width / 2 - 150, ctx.canvas.height / 2 + 110);
        ctx.fillText("Pil ner = Sänk volym", ctx.canvas.width / 2 - 150, ctx.canvas.height / 2 + 135);
    }
}

function drawPauseScreen(){
    if (ctx.canvas.width < 900) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(ctx.canvas.width / 2 - 125, ctx.canvas.height / 2 - 35, 250, 70);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 16px Arial";
        ctx.fillText("PAUS - ESC fortsätter", ctx.canvas.width / 2 - 100, ctx.canvas.height / 2 + 8);
    } else {
        ctx.fillStyle = "#000000";
        ctx.fillRect(ctx.canvas.width / 2 - 195, ctx.canvas.height / 2 - 40, 390, 80);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 24px Arial";
        ctx.fillText("PAUS - tryck ESC för att fortsätta", ctx.canvas.width / 2 - 185, ctx.canvas.height / 2 + 8);
    }
}

function loop(){
    // Börjar spel loopen och bestämmer hur fort vägmarkeringarna ska röra på sig, ritar också ut bilarna och bakgrunden
    lineOffset = (lineOffset + 10 + getLevel()) % 60;
    drawBackground();
    drawPlayerCar();
    drawEnemyCar();

    // Kollar hela tiden om det är en kollision med en annan bil eller en vägg
    collisionDetection();
    if (!collision) { // Så länge det inte är en krock så spelas motorljud upp och poängen ökar
        points++;
        idleSound.play();
    }
    drawScore();

    // Om det är en krock så pausas ljudet och antalet liv minskar.
    if (collision) {
        idleSound.pause();
        engineSound.pause();
        lives = lives - 1;

        if (lives <= 0) {
            // Game over, man har inga liv kvar och så spelas krockljudet upp samt stoppar spelet
            if (ctx.canvas.width < 900) {
                ctx.fillStyle = "#000000";
                ctx.fillRect(ctx.canvas.width / 2 - 140, ctx.canvas.height / 2 - 110, 280, 220);
                ctx.fillStyle ="#cf0000";
                ctx.font = "bold 36px Arial";
                ctx.fillText("GAME OVER!", ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 - 55);
                ctx.fillStyle = "#ffffff";
                ctx.font = "16px Arial";
                ctx.fillText("ENTER = spela igen", ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 - 15);
                ctx.fillText("Poäng: " + points, ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 + 15);
                ctx.fillText("Nivå: " + getLevel(), ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 + 40);
                if (points > highscore){
                    ctx.fillText("Nytt highscore!", ctx.canvas.width / 2 - 120, ctx.canvas.height / 2 + 65);
                }
            } else {
                ctx.fillStyle = "#000000";
                ctx.fillRect(ctx.canvas.width / 2 - 180, ctx.canvas.height / 2 - 50, 360, 200);
                ctx.fillStyle ="#cf0000";
                ctx.font = "bold 48px Arial";
                ctx.fillText("GAME OVER!", ctx.canvas.width / 2 - 150, ctx.canvas.height / 2);
                ctx.fillStyle = "#ffffff";
                ctx.font = "20px Arial";
                ctx.fillText("ENTER = spela igen", ctx.canvas.width / 2 - 140, ctx.canvas.height / 2 + 40);
                ctx.fillText("Poäng: " + points, ctx.canvas.width / 2 - 140, ctx.canvas.height / 2 + 75)
                ctx.fillText("Nivå: " + getLevel(), ctx.canvas.width / 2 - 140, ctx.canvas.height / 2 + 100)
                if (points > highscore){
                    ctx.fillText("Nytt highscore!", ctx.canvas.width / 2 - 140, ctx.canvas.height / 2 + 125)
                }
            }
            crashSoundLong.pause();
            crashSoundLong.currentTime = 0;
            crashSoundLong.play();
            clearInterval(loopInterval);
            playerCarSpeed = 0;
            enemyCarSpeed = 0;
            moveDown = false;
            moveUp = false;
            moveRight = false;
            moveLeft = false;
            if (points > highscore) { // Lägger till ev highscore
                highscore = points;
                localStorage.setItem("highscore", highscore);
            }
        } 
        else {
            // Du har liv kvar, spela upp krockljud och sätter tillbaka bilen i mitten längst ner
            crashSoundShort.pause();
            crashSoundShort.currentTime = 0;
            crashSoundShort.play();
            playerCar.x = ctx.canvas.width / 2 - carWidth / 2;
            playerCar.y = ctx.canvas.height - carHeight - 20;

            // Flytta fiendebilarna upp ovanför skärmen så du inte krockar direkt igen
            for (var i = 0; i < enemyCars.length; i++) {
                enemyCars[i].y = -250 * (i + 1);
            }
        }
    }
}

function drawScore(){
    // Ritar ut poäng, nivå, highscore och antalet liv man har kvar uppe i vänstra hörnet
    ctx.fillStyle = "#ffffff";
    if (ctx.canvas.width < 900) {
        ctx.font = "bold 14px Arial";
        ctx.fillText("Poäng: " + points, 5, 20);
        ctx.fillText("Nivå: " + getLevel(), 5, 40);
        ctx.fillText("Highscore: " + highscore, 5, 60);
        ctx.fillText("Liv: " + lives, 5, 80);
    } else {
        ctx.font = "bold 24px Arial";
        ctx.fillText("Poäng: " + points, scoreX, scoreY);
        ctx.fillText("Nivå: " + getLevel(), scoreX, scoreY + 30);
        ctx.fillText("Highscore: " + highscore, scoreX, scoreY + 60);
        ctx.fillText("Liv: " + lives, scoreX, scoreY + 90);
    }
}

function getLevel(){ // Räknar ut och returnerar vilken nivå man är på, nivån ökar var 250 poäng
    return Math.floor(points / 250) + 1;
}

function getPlayerSpriteX(){
    // Väljer spelarbilens bild beroende på antal liv
    if (lives == 2) {
        return 284;
    }
    if (lives <= 1) {
        return 479;
    }
    return 88;
}

function drawPlayerCar(){
    // Om bilen gör sig så får den en riktning och en hastighet i den riktningen, ritar ut bilen på den position den har just nu
    if (moveUp) {
        playerCar.y -=playerCarSpeed;
    }
    if (moveDown) {
        playerCar.y += playerCarSpeed;
    }
    if (moveLeft) {
        playerCar.x -= playerCarSpeed;
    }
    if (moveRight) {
        playerCar.x += playerCarSpeed;
    }

    ctx.drawImage(playerCarImage, getPlayerSpriteX(), 45, 55, 120, playerCar.x, playerCar.y, carWidth, carHeight);
}

function drawEnemyCar(){
    // Loopar igenom listan med fiendebilar och ritar ut dem, åker dem utanför skärmen så flyttas de upp till toppen igen på en slumpmässig position
    for (var i = 0; i < enemyCars.length; i++) {
        enemyCars[i].y += enemyCarSpeed + 2 * getLevel();
        if (enemyCars[i].y > ctx.canvas.height) {
            resetEnemyCar(i);
        }
        ctx.drawImage(enemyCarImage, 88, 167, 55, 120,
            enemyCars[i].x, enemyCars[i].y, carWidth, carHeight);
    }
}

function resetEnemyCar(index){
    // Flyttar fiendebilen till en slumpmässig position på vägen och placerar den ovanför den högsta fiendebilen
    enemyCars[index].x = Math.random() * (roadRight - roadLeft - carWidth) + roadLeft;

    var topCarY = 0;
    for (var i = 0; i < enemyCars.length; i++) {
        if (i != index && enemyCars[i].y < topCarY) {
            topCarY = enemyCars[i].y;
        }
    }
    enemyCars[index].y = topCarY - 300;
}

function keyDownHandler(event){
    // Hanterar knapptryck för att styra bilen, spelar upp motorljud när man gasar
    if (event.keyCode == 27) {
        if (gameStarted && lives > 0) {
            if (paused) {
                paused = false;
                loopInterval = setInterval(loop, TIME_PER_FRAME);
            } else {
                paused = true;
                clearInterval(loopInterval);
                idleSound.pause();
                engineSound.pause();
                drawPauseScreen();
            }
        }
        return;
    }

    if (event.keyCode == 13) {
        if (lives <= 0) {
            location.reload();
        } else if (!gameStarted) {
            gameStarted = true;
            loopInterval = setInterval(loop, TIME_PER_FRAME);
        }
        return;
    }

    if (event.keyCode == 82) {
    if (confirm("Vill du rensa highscore?")) {
        highscore = 0;
        localStorage.removeItem("highscore");
        location.reload();
    }
    return;
    }

    if (!gameStarted || paused || lives <= 0) {
        return;
    }

    playerCarSpeed = 10;
    if (event.keyCode == KEY_W) {
        if (!moveUp) {
            engineSound.currentTime = 1.5;
            engineSound.play();
        }
        moveUp = true;
    }
    else if (event.keyCode == KEY_D) {
        moveRight = true;
    }
    else if (event.keyCode == KEY_S) {
        moveDown = true;
    }
    else if (event.keyCode == KEY_A) {
        moveLeft = true;
    }

    if (event.keyCode == 38){
        volume = Math.min(1, volume + 0.1);
        idleSound.volume = volume;
        engineSound.volume = volume;
        crashSoundShort.volume = volume + 0.2;
        crashSoundLong.volume = volume + 0.2;
    }
    if (event.keyCode == 40){
        volume = Math.max(0, volume - 0.1);
        idleSound.volume = volume;
        engineSound.volume = volume;
        crashSoundShort.volume = volume + 0.2;
        crashSoundLong.volume = volume + 0.2;
    }
}

function keyUpHandler(event){
    // När man släpper knapparna så slutar man röra på sig och motorljudet stannar.
    if (event.keyCode == KEY_W) {
        moveUp = false;
        engineSound.pause();
    }
    else if (event.keyCode == KEY_D) {
        moveRight = false;
    }
    else if (event.keyCode == KEY_S) {
        moveDown = false;
    }
    else if (event.keyCode == KEY_A) {
        moveLeft = false;
    }

    if (!moveUp && !moveDown && !moveLeft && !moveRight) {
        playerCarSpeed = 0;
    }
}

function collisionDetection(){
    // Kollar om spelaren krockar med någon fiendebil
    collision = false;
    for (var i = 0; i < enemyCars.length; i++) {
        if (playerCar.x + hitboxOffsetX < enemyCars[i].x + enemyHitboxOffsetX + hitboxWidth &&
            playerCar.x + hitboxOffsetX + hitboxWidth > enemyCars[i].x + enemyHitboxOffsetX &&
            playerCar.y + hitboxOffsetY < enemyCars[i].y + hitboxOffsetY + hitboxHeight &&
            playerCar.y + hitboxOffsetY + hitboxHeight > enemyCars[i].y + hitboxOffsetY) {
            collision = true;
        }
        if ( // Kollar om bilen är utanför skärmen, då blir det att man "krockar" men kanten på skärmen
            playerCar.x < 0 - carWidth/2 ||
            playerCar.x> ctx.canvas.width ||
            playerCar.y < 0 - carHeight*3/4||
            playerCar.y > ctx.canvas.height - carHeight*1/4) {
            collision = true;
        }
        if (playerCar.x > roadRight - carWidth || playerCar.x < roadLeft){ // Om man kör på gräset så kan man inte röra sig framåt, man åker sakta bakåt

            playerCar.y += 2.15;
            if (moveUp || moveDown || moveLeft || moveRight) {
                playerCarSpeed = 7;
            }
        }
        else {
            if (moveUp || moveDown || moveLeft || moveRight) {
                playerCarSpeed = 10;
            }
        }
    }
}