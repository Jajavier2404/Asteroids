import pygame, sys, os , random, math
from pygame.locals import *

pygame.init()
fps = pygame.time.Clock()

#colores
WHITE = (255, 255, 255)
RED = (255, 0, 0)
GREEN = (0, 255, 0)
BLACK = (0, 0, 0)

#globals
WIDTH = 800
HEIGHT = 600
time = 0

#Se inicializa la ventana


window = pygame.display.set_mode((WIDTH, HEIGHT), 0 , 32)
pygame.display.set_caption("Asteroids Jax")

#cargado de imagenes
bg = pygame.image.load(os.path.join("images", "bg.jpg"))
debris = pygame.image.load(os.path.join("images", "debris2_brown.png"))
ship = pygame.image.load(os.path.join("images", "ship.png"))

ship_x = WIDTH / 2 -50
ship_y = HEIGHT / 2 -50
ship_angle=0
ship_is_rotating= False
ship_acelerating= False
left_key= False
right_key= False
speed_ship= 10


#creacion de funcion de rotacion de la nave
def rot_center(image, angle):
    ori_rect = image.get_rect()
    rot_image = pygame.transform.rotate(image, angle)
    rot_rect = ori_rect.copy()
    rot_rect.center = rot_image.get_rect().center
    rot_image = rot_image.subsurface(rot_rect).copy()
    return rot_image

#crear la funcion deljuego 
def draw(canvas):
    global time
    canvas.fill(BLACK)
    canvas.blit(bg, (0, 0)) 
    canvas.blit(debris,(time*.3,0))
    canvas.blit(debris,(time*.3- WIDTH,0))
    time += 1
    #Dibujar la nave
    canvas.blit(rot_center(ship,ship_angle), (ship_x,ship_y))
    
def handle_input():
    global ship_angle, ship_is_rotating, left_key, right_key
    global ship_x, ship_y,speed_ship, ship_acelerating
    for event in pygame.event.get():
        if event.type == QUIT:
            pygame.quit()
            sys.exit()
            
        elif event.type == KEYDOWN:
            if event.key == K_LEFT:
                ship_is_rotating= True
                left_key= True
            elif event.key == K_RIGHT:
                ship_is_rotating= True
                right_key= True
            elif event.key == K_UP:
                ship_acelerating= True
                
            
                
        elif event.type == KEYUP:
            ship_acelerating= False
            
            if event.key == K_LEFT:
                left_key= False
                ship_is_rotating= False
            elif event.key == K_RIGHT:
                ship_is_rotating= False
                right_key= False
        
          
    if ship_is_rotating and right_key:
        ship_angle= ship_angle - 10
    elif ship_is_rotating and left_key:
        ship_angle= ship_angle + 10
    if ship_acelerating:
        ship_x= (ship_x + math.cos(math.radians(ship_angle))*speed_ship)
        ship_y= (ship_y + -math.sin(math.radians(ship_angle))*speed_ship)



def update_screen():
    pygame.display.update()
    fps.tick(60)
    

#bucle del juego ASTEROIDS
while True:
    draw(window)
    handle_input()
    #game_logic()
    update_screen()