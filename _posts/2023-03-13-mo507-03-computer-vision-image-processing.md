---
layout: post
title: "[MO507] 03. 컴퓨터 비전과 이미지 처리"
date: 2023-03-13 12:10:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo507/MO507_chapter_03_page_054.png
---


- 원본 페이지: 53–130



## 먼저 보는 핵심

컴퓨터 비전과 이미지 처리의 기본 흐름을 교통 문제에 연결해 공부했다. 영상에서 필요한 특징을 추출하고 객체나 상황을 인식하는 과정이 교통 모니터링과 자동화의 기반임을 정리했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 54페이지](/assets/images/course-mo507/MO507_chapter_03_page_054.png)

### 페이지 53
> Intelligent Transportation System (ITS) -
> Overview
>
>
> Overview of Computer Vision

### 페이지 54
> What is Computer Vision?
> • Deals with the development of the theoretical and
> algorithmic basis by which useful information
> about the 3D world can be automatically extracted
> and analyzed from a single or multiple o 2D
> images of the world.

### 페이지 55
> Computer Vision, Also Known As ...
> • Image Analysis
> • Scene Analysis
> • Image Understanding

### 페이지 56
> Some Related Disciplines
> • Image Processing
> • Computer Graphics
> • Pattern Recognition
> • Robotics
> • Artificial Intelligence

### 페이지 57
> Image Processing
>
>
>
>
> • Image Enhancement

### 페이지 58
> Image Processing (cont’d)
> • Image Restoration(e.g., correcting out-focus
> images)

### 페이지 59
> Image Processing (cont’d)
> • Image Compression

### 페이지 60
> Computer Graphics
> • Geometric modeling

### 페이지 61
> Computer Vision

### 페이지 62
> Robotic Vision
> • Application of computer vision in
> robotics.
> • Some important applications include :
> – Autonomous robot navigation
> – Inspection and assembly

### 페이지 63
> Pattern Recognition
> • Has a very long history (research work in this field
> started in the 60s).
> • Concerned with the recognition and classification of
> 2D objects mainly from 2D images.
> • Many classic approaches only worked under very
> constrained views (not suitable for 3D objects).
> • It has triggered much of the research which led to
> today’s field of computer vision.
> • Many pattern recognition principles are used
> extensively in computer vision.

### 페이지 64
> Artificial Intelligence
> • Concerned with designing systems that are intelligent
> and with studying computational aspects of
> intelligence.
> • It is used to analyze scenes by computing a symbolic
> representation of the scene contents after the images
> have been processed to obtain features.
> • Many techniques from artificial intelligence play an
> important role in many aspects of computer vision.
> • Computer vision is considered a sub-field of artificial
> intelligence.

### 페이지 65
> Why is Computer Vision
> Difficult?
> • It is a many-to-one mapping
> – A variety of surfaces with different material
> and geometrical properties, possibly under
> different lighting conditions, could lead to
> identical images
> – Inverse mapping has non unique solution (a
> lot of information is lost in the
> transformation from the 3D world to the 2D
> image)
> • It is computationally intensive
> • We do not understand the recognition

### 페이지 66
> Practical Considerations
>
> • Impose constraints to recover the scene
> – Gather more data (images)
> – Make assumptions about the world
>
> • Computability and robustness
> – Is the solution computable using
> reasonable resources?
>
> – Is the solution robust?
> • Industrial computer vision systems work very well

### 페이지 67
> An Industrial Computer Vision System

### 페이지 68
> The Three Processing Levels
>
> • Low-level processing
> – Standard procedures are applied to improve image quality
> – Procedures are required to have no intelligent capabilities.

### 페이지 69
> The Three Processing Levels (cont’d)
>
> • Intermediate-level processing
> – Extract and characterize components in the image
> – Some intelligent capabilities are required.

### 페이지 70
> The Three Processing Levels (cont’d)
>
> • High-level processing
> – Recognition and interpretation.
> – Procedures require high intelligent capabilities.

### 페이지 71
> Recognition Cues
> Scene interpretation, even of complex, cluttered scenes is a
> straightforward task for humans.

### 페이지 72
> Recognition Cues (cont’d)
> How are we able to discern reality and an image of reality?
> What clues are present in the image?
> What knowledge do we use to process this image?

### 페이지 73
> The role of color
> What is this object?
> Does color play a role in recognition?
> Might this be easier to recognize from a different view?

### 페이지 74
> The role of texture
> • Characteristic image texture can help us readily
> recognize objects.

### 페이지 75
> The role of shape

### 페이지 76
> The role of grouping

### 페이지 77
> Mathematics in Computer
> Vision
> • In the early days of computer vision, vision systems
> employed simple heuristic methods.
> • Today, the domain is heavily inclined towards
> theoretically, well-founded methods involving non-trivial
> mathematics.
> – Calculus
> – Linear Algebra
> – Probabilities and Statistics
> – Signal Processing
> – Projective Geometry
> – Computational Geometry
> – Optimization Theory
> – Control Theory

### 페이지 78
> Computer Vision Applications
> • Industrial inspection/quality control
> • Surveillance and security
> • Face recognition
> • Gesture recognition
> • Space applications
> • Medical image analysis
> • Autonomous vehicles
> • Virtual reality and much more …...

### 페이지 79
> Visual Inspection

### 페이지 80
> Character Recognition

### 페이지 81
> Document Handling

### 페이지 82
> Signature Verification

### 페이지 83
> Biometrics

### 페이지 84
> Fingerprint Verification /
> Identification

### 페이지 85
> Fingerprint Identification Research
> at UNR
> Minutiae Matching
>
>
>
>
> Delaunay Triangulation

### 페이지 86
> Object Recognition

### 페이지 87
> Object Recognition Research
> at UNR
> reference view 1 reference view 2
>
>
>
>
> novel view recognized

### 페이지 88
> Indexing into Databases
> • Shape content

### 페이지 89
> Indexing into Databases
> (cont’d)
> • Color, texture

### 페이지 90
> Target Recognition
> • Department of Defense (Army, Airforce,
> Navy)

### 페이지 91
> Interpretation of Aerial
> Photography
> Interpretation of aerial photography is a problem domain in both
> computer vision and photogrammetry.

### 페이지 92
> Autonomous Vehicles
> • Land, Underwater, Space

### 페이지 93
> Traffic Monitoring

### 페이지 94
> Face Detection

### 페이지 95
> Face Recognition

### 페이지 96
> Face Detection/Recognition
> Research at UNR

### 페이지 97
> Facial Expression Recognition

### 페이지 98
> Hand Gesture Recognition
> • Smart Human-Computer User
> Interfaces
> • Sign Language Recognition

### 페이지 99
> Human Activity Recognition

### 페이지 100
> Medical Applications
> • skin cancer breast cancer

### 페이지 101
> Astronomy Applications
> Research at UNR
> • Identify radio galaxies having a special morphology
> called “bent-double” (in collaboration with Lawrence
> Livermore National Laboratory)

### 페이지 102
> Morphing

### 페이지 103
> Inserting Artificial Objects into a
> Scene

### 페이지 104
> Intelligent Transportation
> Systems – Overview II

### 페이지 105
> Digital Image Acquisition
> Sensor array
>
>
>
>
>  When photons strike, electron-hole pairs are
> generated on sensor sites.
>  Electrons generated are collected over a certain
> period of time.
>  The number of electrons are converted to pixel
> values. (Pixel is short for picture element.)
>
>
>
>
> www.ece.lsu.edu/gunturk/EE7730/L1.ppt, 2~28pages 2

### 페이지 106
> Digital Image Acquisition
>
> Two types of quantization:
> 1. There are finite number of
> pixels. (Spatial resolution)
> 2. The amplitude of pixel is
> represented by a finite
> number of bits. (Gray-scale
> resolution)
>
>
>
>
> Bahadir K. Gunturk 3

### 페이지 107
> Digital Image Acquisition
> • 256x256 - Found on very cheap
> cameras, this resolution is so low that
> the picture quality is almost always
> unacceptable. This is 65,000 total
> pixels.
> • 640x480 - This is the low end on
> most "real" cameras. This resolution is
> ideal for e-mailing pictures or posting
> pictures on a Web site.
> • 1216x912 - This is a "megapixel"
> image size -- 1,109,000 total pixels --
> good for printing pictures.
> • 1600x1200 - With almost 2 million
> total pixels, this is "high resolution."
> You can print a 4x5 inch print taken at
> this resolution with the same quality
> that you would get from a photo lab.
> • 2240x1680 - Found on 4 megapixel
> cameras -- the current standard -- this
> allows even larger printed photos, with
> good quality for prints up to 16x20
> inches.
> • 4064x2704 - A top-of-the-line digital
> camera with 11.1 megapixels takes
> pictures at this resolution. At this
> setting, you can create 13.5x9 inch
> prints with no loss of picture quality.
>
>
> 4

### 페이지 108
> Matrix Representation of Images
> • A digital image can be written as a matrix
>
>  x[0, 0] x[0,1]  x[0, N − 1] 
>  x[1, 0] x[1,1]  x[1, N − 1] 
> x[n1 , n2 ] =  
>      
>  
>  x[ M − 1, 0]   x[ M − 1, N − 1] MxN
>
>
>
> 35 45 20 
>  43 64 52 
>  
> 10 29 39 
>
>
>
>
> 5

### 페이지 109
> Image Resolution
>
>
>
>
> 6

### 페이지 110
> Bit Depth – Grayscale Resolution
>
>
>
> 8 bits 7 bits
>
> 6 bits 5 bits
>
>
>
>
> 7

### 페이지 111
> Bit Depth – Grayscale Resolution
>
>
>
>
> 4 bits 3 bits
> 2 bits 1 bit
>
>
>
>
> 8

### 페이지 112
> Digital Color Images
> • xR [n1 , n2 ]
> xG [n1 , n2 ]
> xB [n1 , n2 ]
>
>
>
>
> 9

### 페이지 113
> Video
> • x[n1 , n2 , n3 ]
> n1 = vertical position
> n2 = horizontal position
> n3 = frame number
> ~24 frames per second.
>
>
>
>
> 10

### 페이지 114
> Why do we process images?
> • To facilitate their storage and transmission
> • To prepare them for display or printing
> • To enhance or restore them
> • To extract information from them
> • To hide information in them
> • To extract information for Autonomous Driving
>
>
>
>
> 11

### 페이지 115
> Image Processing Example
> • Image Restoration
>
>
>
>
> Original image Blurred Restored by Wiener
> filter
>
>
>
> 12

### 페이지 116
> Image Processing Example
> • Noise Removal
>
>
>
>
> Noisy image Denoised by Median filter
>
>
>
> 13

### 페이지 117
> Image Processing Example
> • Image Enhancement
>
>
> Histogram
> equalization
>
>
>
>
> 14

### 페이지 118
> Image Processing Example
> • Artifact Reduction in Digital Cameras
>
>
>
>
> Original scene Captured by a digital camera Processed to reduce artifacts
>
> 15

### 페이지 119
> Image Processing Example
> • Image Compression
>
>
>
>
> Original image JPEG compressed JPEG compressed
> 64 KB 15 KB 9 KB
>
>
>
> 16

### 페이지 120
> Image Processing Example
> • Object Segmentation
>
>
>
>
> “Rice” image Edges detected using Canny
> filter
>
>
> 17

### 페이지 121
> Image Processing Example
> • Resolution Enhancement
>
>
>
>
> 18

### 페이지 122
> Image Processing Example
> • Watermarking
>
>
>
>
> Original image Watermarked
> image 1
>
> Generate
> watermark
> Watermarked image 2
> Hidden message
>
> Secret key
>
>
> 19

### 페이지 123
> Image Processing Example
> • Face Recognition
>
>
>
>
> Search in the
> database
>
> Surveillance video
>
>
>
>
> 20

### 페이지 124
> Image Processing Example
>  Fingerprint Matching
>
>
>
>
> 21

### 페이지 125
> Image Processing Example
>  Segmentation
>
>
>
>
> 22

### 페이지 126
> Image Processing Example
>  Texture Analysis and Synthesis
>
>
> Photo
>
>
>
>
> Pattern repeated Computer generated
>
> 23

### 페이지 127
> Image Processing Example
> • Face detection and tracking
>
>
>
>
> http://www-2.cs.cmu.edu/~har/faces.html
>
>
>
>
> 24

### 페이지 128
> Image Processing Example
>  Face Tracking
>
>
>
>
> 25

### 페이지 129
> Image Processing Example
>  Object Tracking
>
>
>
>
> 26

### 페이지 130
> Image Processing Example
>  Visually Guided Surgery
>
>
>
>
> 27
