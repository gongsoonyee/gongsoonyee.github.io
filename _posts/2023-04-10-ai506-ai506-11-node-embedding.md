---
layout: post
title: "[AI506] 강의 11 — Node Embedding"
date: 2023-04-10 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
---


- 원본: [AI506_11_node_embedding (1).pdf](<../../original/AI506/pdfs/AI506_11_node_embedding (1).pdf>)
- 페이지 수: 34
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

그래프의 각 노드를 저차원 벡터로 바꾸는 Node Embedding을 공부했다. 그래프에서 가까운 관계나 구조적 유사성을 벡터 공간에 보존하면 노드 분류와 유사도 검색 같은 후속 분석에 활용할 수 있다는 점을 정리했다.

---

## 강의자료 원문

### 페이지 1

> AI506: Data Mining
> and Search
> #11: Node Embedding
> Kijung Shin
> KAIST AI & EE
> (kijungs@kaist.ac.kr)
>
> Most slides are borrowed from http://snap.stanford.edu/proj/embeddings-www/,
> and some of them are modified.

### 페이지 2

> Node Embedding
> • Goal: Efficient task-independent feature learning
> for machine learning in networks!
> node vec
> u
> 𝑓: 𝑢 → ℝ𝑑
> ℝ𝑑
> Feature representation,
> embedding
>
> • Learned vectors can be easily used for various
> downstream machine learning tasks
> ◦ Classification: SVM, logistic regression, etc.
> ◦ Clustering: k-means, hierarchical clustering, etc.
> ◦ Link prediction
> 2/34

### 페이지 3

> Node Embedding
> • Intuition: Find embedding of nodes to d-
> dimensions so that “similar” nodes in the graph
> have embeddings that are close together.
>
>
>
>
> Input Output
>
> 3/34

### 페이지 4

> Setup
> • Assume we have a graph G:
> ◦ V is the vertex set
> ◦ A is the adjacency matrix (assume binary)
> ◦ No node features or extra information is used!
>
>
>
>
> 4/34

### 페이지 5

> Node Embedding
> • Goal is to encode nodes so that similarity in the
> embedding space (e.g., dot product) approximates
> similarity in the original network.
>
>
>
>
> 5/34

### 페이지 6

> Embedding Nodes
> •Goal:
>
>
> Need to define!
>
>
>
>
> 6/34

### 페이지 7

> Learning Node Embeddings
> 1. Define a node similarity function
> ◦ a measure of similarity in the original network.
> 2. Optimize the parameters (i.e., 𝒛𝒗 , 𝒗 ∈ 𝑽)
> so that:
>
>
> Similarity of u and v in the dot product between node
> original network embeddings
>
>
>
>
> 7/34

### 페이지 8

> How to Define Node Similarity?
> • How to Define Node Similarity?
> • Should two nodes have similar embeddings if they
> ◦ are connected?
> ◦ share many neighbors?
> ◦ have similar “structural roles”?
>
>
>
>
> 8/34

### 페이지 9

> Roadmap
> • Node Embedding: Overview
> • Adjacency-based Similarity <<
> • Multi-hop Similarity
> • Random Walk Approaches
> • Conclusions
>
>
>
>
> 9/34

### 페이지 10

> Adjacency-based Similarity
> • Similarity function is just the edge weight
> between u and v in the original network.
> • Intuition: Dot products between node
> embeddings approximate edge existence.
>
>
>
>
> 10/34

### 페이지 11

> Adjacency-based Similarity
>
>
> • Find embedding matrix 𝒁 ∈ ℝ𝒅 𝒙 |𝑽| that
> minimizes the loss 𝓛
> • Option 1: Use stochastic gradient descent (SGD)
> as a general optimization method.
> • Highly scalable, general approach
> • Option 2: Solve matrix decomposition solvers
> (e.g., SVD or QR decomposition routines)
> • Only works in limited cases
> 11/34

### 페이지 12

> Adjacency-based Similarity
> • Drawbacks:
> ◦ Only considers direct, local connections
>
>
>
>
> e.g., the blue node is obviously more
> similar to green compared to red node,
> despite none having direct connections.
>
>
> 12/34

### 페이지 13

> Roadmap
> • Node Embedding: Overview
> • Adjacency-based Similarity
> • Multi-hop Similarity <<
> • Random Walk Approaches
> • Conclusions
>
>
>
>
> 13/34

### 페이지 14

> Multi-hop Similarity
> • Hop-based Similarity
> ◦ E.g., two or three-hop neighbors
>
>
> • Red: Target node
> • Green: 1-hop neighbors
> • Blue: 2-hop neighbors
> • Purple: 3-hop neighbors
>
>
>
>
> 14/34

### 페이지 15

> Multi-hop Similarity
> • Path-based Similarity
>
>
>
>
> # of k-hop paths
> from 𝑢 to 𝑣
>
> • Train embeddings to predict k-hop neighbors.
> • GraRep from Cao et al, 2015
>
>
> 15/34

### 페이지 16

> Multi-hop Similarity
> • Overlap-based Similiarty
>
>
>
>
> • Example overlap functions 𝑺𝒖,𝒗 :
> ◦ Common Neighbors: 𝑁 𝑥 ∩ 𝑁 𝑦
> 1
> ◦ Adamic-Adar Score: σ𝑧∈𝑁 𝑥 ∩𝑁 𝑦
> log 𝑁 𝑧
> ◦ Jaccard Similarity: 𝑁 𝑥 ∩ 𝑁 𝑦 / 𝑁 𝑥 ∪ 𝑁 𝑦
>
> 16/34

### 페이지 17

> Multi-hop Similarity
>
>
>
>
> • 𝑆𝑢,𝑣 is the neighborhood overlap between 𝑢 and 𝑣
> (e.g., Jaccard overlap or Adamic-Adar score)
> • This technique is known as HOPE (Yan et al., 2016)
>
>
> 17/34

### 페이지 18

> Multi-hop Similarity
> Drawbacks:
> • Brittle: Must hand-design deterministic node
> similarity measures
>
>
>
>
> 18/34

### 페이지 19

> Roadmap
> • Node Embedding: Overview
> • Adjacency-based Similarity
> • Multi-hop Similarity
> • Random Walk Approaches <<
> • Conclusions
>
>
>
>
> 19/34

### 페이지 20

> Random-walk Embeddings
>
> probability that 𝑢 and 𝑣
> co-occur on a random
> walk over the network
>
>
> Why Random Walks:
> Flexible stochastic definition of node similarity
> that incorporates both local and higher-order
> neighborhood information
> 20/34

### 페이지 21

> Random-walk Embeddings
>
> 1. Estimate probability of
> visiting node 𝒗 on a random
> walk starting from node 𝒖
> using some random walk
> strategy 𝑅
>
> 2. Optimize embeddings to
> encode these random walk
> statistics.
>
>
> 21/34

### 페이지 22

> Random Walk Optimization
> 1. Run short random walks starting from each
> node on the graph using some strategy 𝑅
> 2. For each node 𝑢 collect 𝑁𝑅(𝑢), the multiset* of
> nodes visited on random walks starting from 𝑢
> 3. Optimize embeddings to according to:
> −
> 𝑢
> Parameterized by 𝑧𝑣 , ∀𝑣
>
> * 𝑁𝑅(𝑢) can have repeat elements since nodes can be visited
> multiple times on random walks
>
> 22/34

### 페이지 23

> Random Walk Optimization
> −
> 𝑢
>
> • Intuition: Optimize embeddings to maximize
> likelihood of random walk co-occurrences.
> • Parameterize 𝑃(𝑣ത | 𝑢) using softmax:
>
>
> ത | 𝑢)
> 𝑃(𝑣
>
> 23/34

### 페이지 24

> Random Walk Optimization
> • Putting things together:
>
>
>
>
> Optimizing random walk embeddings =
> Finding embeddings 𝒛𝒖 that minimize 𝑳
> 24/34

### 페이지 25

> Random Walk Optimization
> • But doing this naively is too expensive!!
>
>
>
>
> Nested sum over nodes
> gives 𝑂( 𝑉 2 ) complexity!!
>
>
>
> 25/34

### 페이지 26

> Negative Sampling
> • Solution: Negative sampling
>
>
>
>
> sigmoid function random distribution
> over all nodes
> • i.e., instead of normalizing w.r.t. all nodes, just
> normalize against k random “negative samples”
>
> 26/34

### 페이지 27

> Negative Sampling
> random distribution
> over all nodes
>
>
>
>
> • Negative nodes:
> ◦ Sampling probabilities are proportional to degrees
>
> • Higher 𝑘 (#negative samples) gives more robust estimates
>
> 27/34

### 페이지 28

> How should We Randomly Walk?
> • So far we have described how to optimize
> embeddings given random walk statistics.
> • What strategies should we use to run these
> random walks?
> ◦ Simplest idea: Just run fixed-length, unbiased
> random walks starting from each node
> (i.e., DeepWalk from Perozzi et al., 2013).
> ◦ But can we do better?
>
>
>
>
> 28/34

### 페이지 29

> node2vec: Biased Walks
> • Idea: use flexible, biased random walks that can
> trade off between local and global views of the
> network (Grover and Leskovec, 2016)
> • High-order biased random walk 𝑅
> ◦ Given a node 𝑢 generates neighborhood 𝑁𝑅 𝑢
> ◦ Idea: Remember where that walk came from
> ◦ Example: Random walk started at 𝒖 and is now at 𝒘
> Same distance to 𝒖
> s2
> s3
> w Farther from 𝒖
>
> u s1
> Closer to 𝒖 29/34

### 페이지 30

> Biased Random Walks
> • 2nd-order Biased random walk 𝑅 has two
> parameters:
> ◦ Return parameter 𝟏/𝒑:
> ▪Return back to the previous node
> ◦ “Walk away” parameter 𝟏/𝒒
> • Example: walker is at 𝑤. Where to go next?
>
>
> s2 1 1/𝑝, 1/𝑞, 1 are
> s3
> w
> unnormalized
> 1/q probabilities
> u s1 1/p => Normalize them
> 30/34

### 페이지 31

> DeepWalk 0.2110 0.1768 0.
> LINE 0.0784 0.1447 0.
> node2vec 0.2581 0.1791 0.
>
> Effects of Parameters node2vec settings (p,q)
> Gain of node2vec [% ]
> 0.25, 0.25
> 22.3
> 4, 1
> 1.3
> 4
> 2
>
> Table 2: M acr o-F1 scores for multilabel classiﬁcation
> Catalog, PPI (Homo sapiens) and Wikipedia wor d
> rence networ ks with a balanced 50% tr ain-test split.
>
> labeled data with a grid search over p, q 2 { 0.25, 0.50
> Under the above experimental settings, we present our re
> two tasks under consideration.
>
> 4.3 M ulti-label classiﬁcation
> In the multi-label classiﬁcation setting, every node is
> oneor morelabelsfrom aﬁniteset L . During thetraining p
> observe a certain fraction of nodes and all their labels. Th
> to predict the labels for the remaining nodes. This is a cha
> igur e 3: Complementar y visualizations of L es M isér ables co- task especially if L is large. We perform multi-label clas
> p=1, q=0.5
> ppear ance networ k gener ated by node2vec with label color s p=1, q=2
> on the following datasets:
> • BlogCatalog [44]: This is a network of social rela
> eﬂecting homophily (top) and str uctur al equivalence(bottom).
> (walk away more) (walk away less)
> of the bloggers listed on the BlogCatalog website.
> bels represent blogger interests inferred through t
> lso exclude a recent approach, GraRep [6], that generalizes LINE
> dataprovided by thebloggers. Thenetwork has10,3
> o incorporate information from network neighborhoods beyond 2-
> 333,983 edges and 39 different labels.
> ops, but does not scale and hence, provides an unfair comparison
> • Protein-Protein Interactions (PPI) [5]: We use a
> Captures
> with other neural embedding basedfeaturelearning methods. Apart Captures
> of the PPI network for Homo Sapiens. The subgr
> rom spectral clustering which has a slightly higher time complex-
> responds to the graph induced by nodes for which
> “Structural Equivalence”
> y since it involves matrix factorization, our experiments stand out
> rom prior work in the sense that all other comparison benchmarks
> Communities
> obtain labels from the hallmark gene sets [21] and
> biological states. Thenetwork has3,890 nodes, 76,5
> re evaluated in settings that equalize for runtime. In doing so, we 3: Complementar y visualizations of L es M isér ables co-
> Figure and 50 different labels.
> iscount for performance gain observed purely because of the im- ance networ k gener ated by node2vec with label 31/34
> appear color s

### 페이지 32

> Roadmap
> • Node Embedding: Overview
> • Adjacency-based Similarity
> • Multi-hop Similarity
> • Random Walk Approaches
> • Conclusions <<
>
>
>
>
> 32/34

### 페이지 33

> Conclusions
> Node Embedding:
> • Embed nodes so that distances in embedding space
> reflect node similarities in the original network
> • Different notions of node similarity:
> ◦ Adjacency-based (i.e., similar if connected)
> ◦ Multi-hop similarity definitions
> ◦ Random walk approaches
>
>
>
>
> 33/34

### 페이지 34

> Conclusions
> • Limitations of what we covered in this lecture
> ◦ Inherently “transductive”: It is impossible to generate
> embeddings for nodes that were not seen during training
> ◦ O(|V|) parameters are needed: there no parameter sharing
> and every node has its own unique embedding vector
> ◦ Do not incorporate node features: Many graphs have
> features that we can and should leverage
> • In the next lecture, we are going to cover new
> approaches based on Graph Neural Networks, which
> address the above limitations
>
>
>
> 34/34
