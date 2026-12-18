---
layout: post
title: "[AI506] 강의 15 — Basic Recommendation"
date: 2023-04-24 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
---


- 원본: [AI506_15_recommend_basic.pdf](<../../original/AI506/pdfs/AI506_15_recommend_basic.pdf>)
- 페이지 수: 46
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

추천 시스템의 기본 접근으로 빈발 항목 집합과 콘텐츠 기반 추천을 공부했다. 항목 자체의 속성이나 함께 선택된 패턴을 이용해 후보를 제안하는 방식이 어떤 상황에 맞는지 정리했다.

---

## 강의자료 원문

### 페이지 1

> AI506: Data Mining
> and Search
> #15: Recommender Systems (1)
>
> Kijung Shin
> KAIST AI & EE
> (kijungs@kaist.ac.kr)
> Most slides are borrowed from http://mmds.org/mmds/v2.1/ch09-recsys1.pdf,
> and some of them are modified.

### 페이지 2

> Recommendations: Example
>
>
>
>
> 2/46

### 페이지 3

> Recommendations: Example
>
>
>
>
> 3/46

### 페이지 4

> Recommendations: Example
>
>
>
>
> 4/46

### 페이지 5

> Recommendations: Example
>
>
>
>
> 5/46

### 페이지 6

> Recommendations: Example
>
>
>
>
> 6/46

### 페이지 7

> Recommendations: Example
> Examples:
>
>
>
>
> Search Recommendations
>
>
>
>
> Items Products, web sites,
> blogs, news items, …
>
>
>
> 7/46

### 페이지 8

> Formal Model
> •X = set of Customers
> •S = set of Items
>
> •Utility function u: X × S → R
> ◦R = set of ratings
> ◦R is a totally ordered set
> ◦e.g., 0-5 stars, real number in [0,1]
>
>
>
> 8/46

### 페이지 9

> Utility Matrix
> Avatar LOTR Matrix Pirates
>
> Alice 1 ? 0.2 ?
> Bob
> ? 0.5 ? 0.3
> Carol
> 0.2 ? 1 ?
> David
> ? ? ? 0.4
> 9/46

### 페이지 10

> Key Problems
> • (1) Gathering “known” ratings for matrix
> ◦ How to collect the data in the utility matrix
>
> • (2) Extrapolate unknown ratings from the
> known ones
> ◦ Mainly interested in high unknown ratings
> ▪ We are not interested in knowing what you don’t like
> but what you like
>
>
> • (3) Evaluating extrapolation methods
> ◦ How to measure success/performance of
> recommendation methods
>
>
> 10/46

### 페이지 11

> (1) Gathering Ratings
> • Explicit
> ◦ Ask people to rate items
> ◦ Doesn’t work well in practice – people
> can’t be bothered
>
> • Implicit
> ◦ Learn ratings from user actions
> ▪ E.g., purchase implies high rating
> ◦ What about low ratings?
>
>
>
>
> 11/46

### 페이지 12

> (2) Extrapolating Utilities
> • Key problem: Utility matrix U is sparse
> ◦ Most people have not rated most items
> ◦ Cold start:
> ▪ New items have no ratings
> ▪ New users have no history
>
>
> • Three approaches to recommender systems:
> ◦ 1) Content-based
> ◦ 2) Collaborative
> ◦ 3) Latent factor based
>
>
>
>
> 12/46

### 페이지 13

> Roadmap
> • Recommendation: Intro
> • Content-based Recommendation <<
> • Collaborative Filtering
> • Evaluation
>
>
>
>
> 13/46

### 페이지 14

> Content-based Recommendations
> • Main idea: Recommend items to customer x
> similar to previous items rated highly by x
>
>
> Example:
> • Movie recommendations
> ◦ Recommend movies with same actor(s),
> director, genre, …
> • Websites, blogs, news
> ◦ Recommend other sites with “similar” content
>
>
>
> 14/46

### 페이지 15

> Plan of Action
> Item profiles
> likes
>
>
>
>
> build
> recommend
>
>
> match Red
> Circles
> Triangles
>
> User profile
> 15/46

### 페이지 16

> Plan of Action: Step 1
> • Item Profile: a set (vector) of features
> 0 1 0 0
>
>
>
>
> 16/46

### 페이지 17

> Plan of Action: Step 2
> • User profile:
> ◦ Weighted average of rated item profiles
> ◦ Variation: weight by difference from average rating for item
> 0.1 0.9 0.2 0.3
>
> R C A H …
>
>
>
>
> 17/46

### 페이지 18

> Plan of Action: Step 3
> • Matching using Cosine Similarity:
> ◦ User profile vector 𝑢, item profile vector 𝑣റ
> 𝑢⋅𝑣
> ◦ Cosine Similarity:
> |𝑢 | | 𝑣 |
>
> High Low
>
>
>
>
> 18/46

### 페이지 19

> Plan of Action: Step 4
> • Recommend items with high cosine similarity
>
>
>
>
> 19/46

### 페이지 20

> Profiles and Prediction
> • For each item, create an item profile
> • Item profile is a set (vector) of features
> ◦ Movies: author, title, actor, director,…
> • User profile:
> ◦ Weighted average of rated item profiles
> ◦ Variation: weight by difference from average
> rating for item
> • Prediction heuristic:
> ◦ Given user profile x and item profile i, estimate
> 𝒙·𝒊
> 𝑢(𝒙, 𝒊) = cos(𝒙, 𝒊) =
> | 𝒙 |⋅| 𝒊 |
>
>
>
> 20/46

### 페이지 21

> Pros: Content-based Approach
> • +: No need for data on other users
> ◦ No cold-start problems for new items
> • +: Able to recommend to users with unique tastes
> • +: Able to recommend new & unpopular items
> ◦ No first-rater problem
> • +: Able to provide explanations
> ◦ Can provide explanations of recommended items by
> listing content-features that caused an item to be
> recommended
>
>
>
>
> 21/46

### 페이지 22

> Cons: Content-based Approach
> • –: Finding the appropriate features is hard
> ◦ E.g., images, movies, music
> • –: Recommendations for new users
> ◦ How to build a user profile?
> • –: Overspecialization
> ◦ Never recommends items outside user’s content profile
> ◦ People might have multiple interests
> ◦ Unable to exploit quality judgments of other users
>
>
>
>
> 22/46

### 페이지 23

> Roadmap
> • Recommendation: Intro
> • Content-based Recommendation
> • Collaborative Filtering <<
> • Evaluation
>
>
>
>
> 23/46

### 페이지 24

> Collaborative Filtering
> • Consider user 𝒙
>
> • Find set 𝑵 of other
> users whose ratings
> are "similar” to
> 𝒙’s ratings
>
> • Estimate 𝒙’s ratings
> based on ratings
> of users in 𝑵
>
>
>
> 24/46

### 페이지 25

> Finding “Similar” Users
> • Idea: Use ratings instead of ages, genders, etc…
> Avatar LOTR Matrix Pirates Frozen
> Alice 4 1 2 5 ?
> Bob 5 1 ? 4 2
> Carol 2 5 5 ? 4
> • Pearson correlation coefficient
> ◦ Let 𝒓𝒙𝒔 be user 𝒙’s rating of s
> ◦ 𝑺𝒙 = items rated by user 𝒙
> 𝒓𝒙 , 𝒓𝒚 … avg.
> ◦ 𝑺𝒚 = items rated by user 𝒚 rating of 𝒙, 𝒚
> ◦ 𝑺𝒙𝒚 = items rated by both users 𝒙 and 𝒚
> σ𝒔∈𝑺𝒙𝑦 𝒓𝒙𝒔 − 𝒓𝒙 𝒓𝑦𝒔 − 𝒓𝑦
> 𝒔𝒊𝒎 𝒙, 𝑦 =
> 𝟐
> σ𝒔∈𝑺𝒙 𝒓𝒙𝒔 − 𝒓𝒙 𝟐 σ𝒔∈𝑺𝑦 𝒓𝑦𝒔 − 𝒓𝑦
> 25/46

### 페이지 26

> Finding “Similar” Users
> • Example: Similarity between Alice and Bob
> Avatar LOTR Matrix Pirates Frozen
> Alice 4 1 2 5 ?
> Bob 5 1 ? 4 2
> Carol 2 5 5 ? 4
>
>
> 𝟒 − 𝟑 𝟓 − 𝟑 + 𝟏 − 𝟑 𝟏 − 𝟑 + (𝟓 − 𝟑)(𝟒 − 𝟑)
> 𝟒−𝟑 𝟐+ 𝟏−𝟑 𝟐+ 𝟐−𝟑 𝟐+ 𝟓−𝟑 𝟐 𝟓−𝟑 𝟐+ 𝟏−𝟑 𝟐+ 𝟒−𝟑 𝟐+ 𝟐−𝟑 𝟐
>
> = 𝟎. 𝟖
>
>
>
> 26/46

### 페이지 27

> Finding “Similar” Users
> • Example: Similarity between Alice and Carol
> Avatar LOTR Matrix Pirates Frozen
> Alice 4 1 2 5 ?
> Bob 5 1 ? 4 2
> Carol 2 5 5 ? 4
>
>
> 𝟒 − 𝟑 𝟐 − 𝟒 + 𝟏 − 𝟑 𝟓 − 𝟒 + (𝟐 − 𝟑)(𝟓 − 𝟒)
> 𝟒−𝟑 𝟐+ 𝟏−𝟑 𝟐+ 𝟐−𝟑 𝟐+ 𝟓−𝟑 𝟐 𝟐−𝟒 𝟐+ 𝟓−𝟒 𝟐+ 𝟓−𝟒 𝟐+ 𝟒−𝟒 𝟐
>
> = −𝟎. 𝟔𝟓
>
>
>
>
> 27/46

### 페이지 28

> Rating Predictions
> • Define similarity 𝒔𝒊𝒎 𝒙, 𝑦 of users 𝒙 and 𝑦
> • Select k nearest neighbors 𝑁(𝑥; 𝑠)
> ◦ Users most similar to 𝑥 who rated 𝑠
> • Estimate rating 𝑟𝑥𝑠 as the weighted average:
>
> σ𝑦∈𝑁(𝑥;𝑠) 𝑠𝑖𝑚(𝑥, 𝑦) ⋅ 𝑟𝑦𝑠
> 𝑟𝑥𝑠
> Ƹ =
> σ𝑦∈𝑁(𝑥;𝑠) 𝑠𝑖𝑚(𝑥, 𝑦)
>
>
>
>
> 28/46

### 페이지 29

> Item-Item Collaborative Filtering
> • So far: User-user collaborative filtering
> • Another view: Item-item collaborative filtering
> ◦ For item 𝒊, find other similar items based on ratings
> ▪ Instead of directors, actors, genres, etc.
> ◦ Estimate rating for item 𝒊 based on ratings for similar items
> ◦ Can use same similarity metrics and prediction functions as
> in user-user model
> • In practice, item-item works better than user-user
> ◦ Why? Items are simpler, users have multiple tastes
>
>
>
>
> 29/46

### 페이지 30

> Item-Item CF (|N|=2)
> users
> movies
>
>
>
>
> - unknown rating - rating between 1 to 5
>
>
> 30/46

### 페이지 31

> Item-Item CF (|N|=2)
> users
> movies
>
>
>
>
> - estimate rating of movie 1 by user 5
>
>
> 31/46

### 페이지 32

> Item-Item CF (|N|=2)
> users
>
> 𝒔𝒊𝒎(𝟏, 𝒎)
> 1.00
>
> -0.18
> movies
>
>
>
>
> 0.41
>
> -0.10
>
> -0.31
>
> 0.59
> Here we use Pearson correlation as similarity:
> Neighbor selection: 1) Subtract mean rating mi from each movie i
> Identify movies similar to m1 = (1+3+5+5+4)/5 = 3.6
> movie 1, rated by user 5 row 1: [-2.6, 0, -0.6, 0, 0, 1.4, 0, 0, 1.4, 0, 0.4, 0]
> 2) Compute cosine similarities between rows
>
> 32/46

### 페이지 33

> Item-Item CF (|N|=2)
> users
>
> 𝒔𝒊𝒎(𝟏, 𝒎)
> 1.00
>
> -0.18
> movies
>
>
>
>
> 0.41
>
> -0.10
>
> -0.31
>
> 0.59
>
> Compute similarity weights:
> sim(1,3) = 0.41, sim(1,6) = 0.59
>
> 33/46

### 페이지 34

> Item-Item CF (|N|=2)
> users
>
>
> 2.6
> movies
>
>
>
>
> Predict by taking weighted average: σ𝒋∈𝑵(𝒊;𝒙) 𝒔𝒊𝒎(𝒊, 𝒋) ⋅ 𝒓𝒋𝒙
> 𝒓𝒊𝒙 =
> r1.5 = (0.41*2 + 0.59*3) / (0.41+0.59) = 2.6 σ𝒔𝒊𝒎(𝒊, 𝒋)
>
> 34/46

### 페이지 35

> Pros/Cons of Collaborative Filtering
> • + Works for any kind of item
> ◦ No feature selection needed
> • - Cold Start:
> ◦ Need enough users in the system to find a match
> • - Sparsity:
> ◦ The user/ratings matrix is sparse
> ◦ Hard to find users that have rated the same items
> • - First rater:
> ◦ Cannot recommend an item that has not been previously rated
> ◦ New items, Esoteric items
> • - Popularity bias:
> ◦ Cannot recommend items to someone with unique taste
> ◦ Tends to recommend popular items
>
>
> 35/46

### 페이지 36

> Hybrid Methods
> • Implement two or more different recommenders
> and combine predictions
> ◦ Perhaps using a linear model
>
> • Add content-based methods to collaborative filtering
> ◦ Item profiles for new item problem
> ◦ Demographics to deal with new user problem
>
>
>
>
> 36/46

### 페이지 37

> Roadmap
> • Recommendation: Intro
> • Content-based Recommendation
> • Collaborative Filtering
> • Evaluation <<
>
>
>
>
> 37/46

### 페이지 38

> Evaluation
> movies
>
> 1 3 4
> 3 5 5
> 4 5 5
> 3
> users
> 3
> 2 2 2
> 5
> 2 1 1
> 3 3
> 1
>
>
>
> 38/46

### 페이지 39

> Evaluation
> movies
>
> 1 3 4
> 3 5 5
> 4 5 5
> 3
> users
> 3
> 2 2 2
> Test Data Set
> 5
> 2 1 1
> 3 3
> 1
>
>
>
> 39/46

### 페이지 40

> Evaluation
> movies
>
> 1 3 4
> 3 5 5
> Training
> 4 5 5 Data Set
> 3
> users
> 3
> 2 ? ?
> ?
> 2 1 ?
> 3 ?
> 1
>
>
>
> 40/46

### 페이지 41

> Evaluation
> movies
>
> 1 3 4
> 3 5 5
> 4 5 5
> 3
> users
> 3
> 2 3.2 2.5
> Prediction
> 4.7
> 2 1 1.0
> 3 7
> 1
>
>
>
> 41/46

### 페이지 42

> Evaluating Predictions
> • Compare predictions with known ratings
> ◦ Root-mean-square error (RMSE)
> 1 ∗ 2
> ▪ σ 𝑟 − 𝑟𝑥𝑖
> |𝑇𝑒𝑠𝑡| (𝑥,𝑖)∈𝑇𝑒𝑠𝑡 𝑥𝑖
> where 𝒓𝒙𝒊 is predicted, 𝒓∗𝒙𝒊 is the true rating of x on i
> ◦ Rank Correlation:
> ▪ Spearman’s correlation between system’s and user’s complete
> rankings
>
>
> • Another approach: 0/1 model
> ◦ Precision:
> ▪ Accuracy of predictions
> ◦ Receiver operating characteristic (ROC)
> ▪ Tradeoff curve between false positives and false negatives
> 42/46

### 페이지 43

> Problems with Error Measures
> • Narrow focus on accuracy may misses the point
> ◦ Diversity / Fairness
> ◦ Order of recommendation
> ◦ Revenue
> • In practice, we care only to predict high ratings:
> ◦ RMSE might penalize a method that does well for high
> ratings and badly for others
>
>
>
>
> 43/46

### 페이지 44

> Collaborative Filtering: Complexity
> • Expensive step is finding k most similar customers:
> • Too expensive to do at runtime
> ◦ Could pre-compute
> • Possible Methods
> ◦ Near-neighbor search in high dimensions (LSH)
> ◦ Clustering
> ◦ Dimensionality reduction
>
>
>
>
> 44/46

### 페이지 45

> Tip: Add Data
> • Leverage all the data
> ◦ Don’t try to reduce data size in an
> effort to make fancy algorithms work
> ◦ Simple methods on large data do best
>
> • Add more data
> ◦ e.g., add IMDB data on genres
>
> • More data beats better algorithms
>
>
>
>
> 45/46

### 페이지 46

> Roadmap
> • Recommendation Systems (1)
> ◦ Recommendation: Intro
> ◦ Content-based Recommendation
> ◦ Collaborative Filtering
> ◦ Evaluation
> • Recommender Systems (2) <<
> ◦ Netflix Challenge: Intro
> ◦ Latent Factor Model
> ◦ Netflix Challenge: Result
>
>
>
>
> 46/46
