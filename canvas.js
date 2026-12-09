"use strict";
$(document).ready(init);

var ctx;
var roadLeft;
var roadRight;
var lineOffset = 0;
var playerCarImage = new Image();
var enemyCarImage = new Image();
const carWidth = 100;
const carHeight = 200;
const hitboxOffsetX = 12;
const hitboxOffsetY = 20;
const hitboxWidth = carWidth - hitboxOffsetX * 2;
const hitboxHeight = carHeight - hitboxOffsetY * 2;
const enemyHitboxOffsetX = hitboxOffsetX + 2;
var playerCarX;
var playerCarY;
var enemyCarX = [];
var enemyCarY = [];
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
var lives = 3;

function init(){
    // Ritar ut en canvas
    ctx = $("#myCanvas")[0].getContext("2d");

    // Gör så att canvasen fyller hela skärmen och tar bort scrollbars
    $("body").css("margin", "0px");
    $("body").css("overflow", "hidden");
    setCanvas();
    $(window).resize(setCanvas); // Gör så att canvasen fyller hela skärmen även när man ändrar storlek på fönstret

    // Laddar in bilderna för spelaren och fienderna
    playerCarImage.src = "img/carSprite.png";
    enemyCarImage.src = "img/carSprite.png";

    // Skapar fiendebilarna och placerar ut dem på slumpmässiga positioner
    for (var i = 0; i < enemyCarCount; i++) {
        enemyCarX.push(Math.random() * (roadRight - roadLeft - carWidth) + roadLeft);
        enemyCarY.push(i * -250);
        resetEnemyCar(i);
    }

    // Hanterar knapptryck för att styra bilen
    $(document).keydown(keyDownHandler);
    $(document).keyup(keyUpHandler);

    points = 0;

    loopInterval = setInterval(loop, TIME_PER_FRAME); // Kör loopen som ritar ut spelet 30 gånger per sekund
}

function setCanvas(){
    // Bestämmer storleken på canvasen
    ctx.canvas.width = $(window).width();
    ctx.canvas.height = $(window).height();
    roadLeft = ctx.canvas.width / 4;
    roadRight = ctx.canvas.width * 3 / 4;
    playerCarX = ctx.canvas.width / 2 - carWidth / 2;
    playerCarY = ctx.canvas.height - carHeight - 20;
    drawBackground();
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

function loop(){
    lineOffset = (lineOffset + 10 + getLevel()) % 60;
    drawBackground();
    drawPlayerCar();
    drawEnemyCar();
    collisionDetection();
    if (!collision) {
        points++;
    }
    drawScore();
    if (collision) {
        // Ett liv försvinner vid kollisionen
        lives = lives - 1;

        if (lives <= 0) {
            // Game over, precis som förut
            clearInterval(loopInterval);
            playerCarSpeed = 0;
            enemyCarSpeed = 0;
            moveDown = false;
            moveUp = false;
            moveRight = false;
            moveLeft = false;
            if (points > highscore) {
                highscore = points;
                localStorage.setItem("highscore", highscore);
            }
            if (confirm("Game Over! Your score: " + points)) {
                location.reload();
            }
        } else {
            // Du har liv kvar: sätt tillbaka bilen i mitten längst ner
            playerCarX = ctx.canvas.width / 2 - carWidth / 2;
            playerCarY = ctx.canvas.height - carHeight - 20;

            // Flytta fiendebilarna upp ovanför skärmen så du inte krockar direkt igen
            for (var i = 0; i < enemyCarX.length; i++) {
                enemyCarY[i] = -250 * (i + 1);
            }
        }
    }
}

function drawScore(){
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px Arial";
    ctx.fillText("Poäng: " + points, scoreX, scoreY);
    ctx.fillText("Nivå: " + getLevel(), scoreX, scoreY + 30);
    ctx.fillText("Highscore: " + highscore, scoreX, scoreY + 60);
    ctx.fillText("Liv: " + lives, scoreX, scoreY + 90);
}

function getLevel(){
    return Math.floor(points / 250) + 1;
}

// Väljer vilken bil i spritearket som ska ritas, bilen blir mer trasig ju färre liv som är kvar
function getPlayerSpriteX(){
    if (lives >= 3) {
        return 88;
    }
    else if (lives == 2) {
        return 284;
    }
    else {
        return 479;
    }
}

function drawPlayerCar(){
    // Om bilen gör sig så får den en riktning och en hastighet i den riktningen
    if (moveUp) {
        playerCarY -=playerCarSpeed;
    }
    if (moveDown) {
        playerCarY += playerCarSpeed;
    }
    if (moveLeft) {
        playerCarX -= playerCarSpeed;
    }
    if (moveRight) {
        playerCarX += playerCarSpeed;
    }

    ctx.drawImage(playerCarImage, getPlayerSpriteX(), 45, 55, 120, playerCarX, playerCarY, carWidth, carHeight);
}

function drawEnemyCar(){
    // Loopar igenom listan med fiendebilar och ritar ut dem, åker dem utanför skärmen så flyttas de upp till toppen igen på en slumpmässig position
    for (var i = 0; i < enemyCarX.length; i++) {
        enemyCarY[i] += enemyCarSpeed + 2 * getLevel();
        if (enemyCarY[i] > ctx.canvas.height) {
            resetEnemyCar(i);
        }
        ctx.drawImage(enemyCarImage, 88, 167, 55, 120,
            enemyCarX[i], enemyCarY[i], carWidth, carHeight);
    }
}

function resetEnemyCar(index){
    // Flyttar fiendebilen till en slumpmässig position på vägen och placerar den ovanför den högsta fiendebilen
    enemyCarX[index] = Math.random() * (roadRight - roadLeft - carWidth) + roadLeft;

    var topCarY = 0;
    for (var i = 0; i < enemyCarY.length; i++) {
        if (i != index && enemyCarY[i] < topCarY) {
            topCarY = enemyCarY[i];
        }
    }
    enemyCarY[index] = topCarY - 300;
}

// Hanterar knapptryck för att styra bilen
function keyDownHandler(event){
    playerCarSpeed = 10;
    if (event.keyCode == KEY_W) {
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
}

function keyUpHandler(event){
    if (event.keyCode == KEY_W) {
        moveUp = false;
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
    for (var i = 0; i < enemyCarX.length; i++) {
        if (playerCarX + hitboxOffsetX < enemyCarX[i] + enemyHitboxOffsetX + hitboxWidth &&
            playerCarX + hitboxOffsetX + hitboxWidth > enemyCarX[i] + enemyHitboxOffsetX &&
            playerCarY + hitboxOffsetY < enemyCarY[i] + hitboxOffsetY + hitboxHeight &&
            playerCarY + hitboxOffsetY + hitboxHeight > enemyCarY[i] + hitboxOffsetY) {
            collision = true;
        }
        if (
            playerCarX < 0 - carWidth/2 ||
            playerCarX> ctx.canvas.width ||
            playerCarY < 0 - carHeight*3/4||
            playerCarY > ctx.canvas.height - carHeight*1/4) {
            collision = true;
        }
        if (playerCarX > roadRight - carWidth || playerCarX < roadLeft){
            playerCarY += 2.15;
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
