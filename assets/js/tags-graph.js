(function () {
  'use strict';

  var toggle = document.getElementById('tags-graph-toggle');
  var listView = document.getElementById('tags-list-view');
  var graphView = document.getElementById('tags-graph-view');
  var canvas = document.getElementById('tags-graph-canvas');
  var wrap = document.getElementById('tags-graph-canvas-wrap');
  var dataElement = document.getElementById('tags-graph-data');
  var popover = document.getElementById('tags-graph-popover');
  if (!toggle || !listView || !graphView || !canvas || !wrap || !dataElement || !popover) {
    console.error('The tags graph is missing required page elements.');
    return;
  }

  var context = canvas.getContext('2d');
  if (!context) {
    console.error('Unable to create a canvas context for the tags graph.');
    return;
  }

  var graphData;
  try {
    graphData = JSON.parse(dataElement.textContent);
  } catch (error) {
    console.error('Unable to parse the tags graph data.', error);
    return;
  }

  var postNodes = graphData.posts.map(function (post) {
    return Object.assign({}, post, { type: 'post', radius: 5 });
  });
  var postsById = new Map(postNodes.map(function (post) { return [post.id, post]; }));
  // "tags" draws tag-post links; "concepts" draws concept-post links plus concept-concept relations.
  // Both kinds of keyword node use type 'tag' so layouts, sizing and labels work unchanged.
  var graphSource = 'tags';
  var tagNodes, groupNodes, nodes, edges, maximumDegree;
  // allNodes/allEdges hold the whole graph; nodes/edges are the part shown under the group filter.
  var allNodes = [], allEdges = [];
  var hiddenGroups = new Set();
  var OTHER_GROUP = 'group:__other__';
  // Parent keyword groups (_data/tag_groups.yml) are drawn as larger colored nodes linked to their tags.
  var GROUP_COLORS = ['#3a6fd8', '#2f9a74', '#c2591d', '#8a4fd0', '#c03d7a', '#8f8417', '#1d8fa8', '#b33a3a', '#5a7a1f'];
  function groupColor(group) { return GROUP_COLORS[group.colorIndex % GROUP_COLORS.length]; }
  function withAlpha(hex, alphaValue) {
    var value = parseInt(hex.slice(1), 16);
    return 'rgba(' + (value >> 16 & 255) + ', ' + (value >> 8 & 255) + ', ' + (value & 255) + ', ' + alphaValue + ')';
  }
  function buildGraph(source) {
    graphSource = source;
    var keywords = source === 'concepts' ? (graphData.concepts || []) : graphData.tags;
    tagNodes = keywords.map(function (tag) {
      var relatedPosts = tag.posts.map(function (id) { return postsById.get(id); }).filter(Boolean);
      return Object.assign({}, tag, { type: 'tag', posts: relatedPosts });
    });
    groupNodes = [];
    if (source === 'tags') {
      var tagsById = new Map(tagNodes.map(function (tag) { return [tag.id, tag]; }));
      groupNodes = (graphData.groups || []).map(function (group, index) {
        var children = (group.tags || []).map(function (id) { return tagsById.get(id); }).filter(Boolean);
        var groupNode = { id: group.id, label: group.label, type: 'group', colorIndex: index, children: children, posts: [], radius: 11 };
        var postIds = new Set();
        children.forEach(function (tag) {
          tag.group = groupNode;
          tag.posts.forEach(function (post) { postIds.add(post.id); });
        });
        groupNode.postCount = postIds.size;
        return groupNode;
      }).filter(function (groupNode) { return groupNode.children.length; });
    }
    nodes = groupNodes.concat(tagNodes, postNodes);
    edges = [];
    groupNodes.forEach(function (groupNode) {
      groupNode.children.forEach(function (tag) {
        edges.push({ source: groupNode, target: tag, group: groupNode });
      });
    });
    tagNodes.forEach(function (tag) {
      tag.posts.forEach(function (post) {
        edges.push({ source: tag, target: post });
      });
    });
    var keywordsById = new Map(tagNodes.map(function (tag) { return [tag.id, tag]; }));
    tagNodes.forEach(function (tag) {
      tag.relatedConcepts = [];
    });
    tagNodes.forEach(function (tag) {
      (tag.related || []).forEach(function (id) {
        var other = keywordsById.get(id);
        if (!other) return;
        edges.push({ source: tag, target: other, relation: true });
        tag.relatedConcepts.push(other);
        other.relatedConcepts.push(tag);
      });
    });
    nodes.forEach(function (node) { node.degree = 0; });
    edges.forEach(function (edge) {
      edge.source.degree += 1;
      edge.target.degree += 1;
    });
    maximumDegree = Math.max.apply(null, nodes.map(function (node) { return node.degree; }));
    postNodes.forEach(function (post) { post.keywordNodes = []; });
    tagNodes.forEach(function (tag) {
      tag.posts.forEach(function (post) { post.keywordNodes.push(tag); });
    });
    allNodes = nodes;
    allEdges = edges;
    applyVisibility();
  }

  function groupKeyOf(tag) { return tag.group ? tag.group.id : OTHER_GROUP; }
  function isNodeVisible(node) {
    if (graphSource !== 'tags' || !hiddenGroups.size) return true;
    if (node.type === 'group') return !hiddenGroups.has(node.id);
    if (node.type === 'tag') return !hiddenGroups.has(groupKeyOf(node));
    if (!node.keywordNodes.length) return true;
    return node.keywordNodes.some(function (tag) { return !hiddenGroups.has(groupKeyOf(tag)); });
  }
  function applyVisibility() {
    nodes = allNodes.filter(isNodeVisible);
    var shown = new Set(nodes);
    edges = allEdges.filter(function (edge) { return shown.has(edge.source) && shown.has(edge.target); });
  }
  buildGraph('tags');
  var nodeSize = { min: 6, max: 8 };
  function applyNodeSizes() {
    ['tag', 'post'].forEach(function (type) {
      var group = allNodes.filter(function (node) { return node.type === type; });
      var degrees = group.map(function (node) { return node.degree; });
      var minDegree = Math.min.apply(null, degrees);
      var maxDegree = Math.max.apply(null, degrees);
      group.forEach(function (node) {
        var degreeRatio = maxDegree === minDegree ? 0 : (node.degree - minDegree) / (maxDegree - minDegree);
        var sizeRatio = Math.sqrt(degreeRatio);
        node.radius = nodeSize.min + sizeRatio * (nodeSize.max - nodeSize.min);
      });
    });
  }
  applyNodeSizes();
  if (!nodes.length) {
    console.error('The tags graph contains no nodes.');
    return;
  }

  var graphLinks = Array.from(document.querySelectorAll('.all-tags-workspace .topics-nav a'));
  var tagSections = Array.from(document.querySelectorAll('.all-tags-group'));
  function highlightTag(id) {
    graphLinks.forEach(function (link) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  graphLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      highlightTag(decodeURIComponent(link.hash.slice(1)));
    });
  });
  if ('IntersectionObserver' in window) {
    var tagObserver = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (entry) { return entry.isIntersecting; })
        .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
      if (visible[0]) highlightTag(visible[0].target.id);
    }, { rootMargin: '-100px 0px -50% 0px' });
    tagSections.forEach(function (section) { tagObserver.observe(section); });
  }

  var width = 0;
  var height = 0;
  var pixelRatio = 1;
  var zoom = 1;
  var panX = 0;
  var panY = 0;
  var alpha = 1;
  var animationFrame = 0;
  var layoutAnimationFrame = 0;
  var pointer = null;
  var activeNode = null;
  var hoveredNode = null;
  var relatedIds = null;
  var initialized = false;
  // Keep the whole graph in view until the user pans or zooms by hand.
  var autoFit = true;
  var popoverNode = null;
  var popoverContent = popover.querySelector('.tags-graph-popover-content');
  var closeButton = popover.querySelector('.tags-graph-popover-close');
  var layoutSelect = document.getElementById('tags-graph-layout');
  if (!layoutSelect) {
    console.error('The tags graph is missing its layout selector.');
    return;
  }
  var layoutMode = 'force';
  var forceSettings = {
    center: 0.52,
    repulsion: 10,
    linkStrength: 1,
    linkDistance: 250
  };

  function seedPosition(node, index) {
    var angle = index * 2.399963229728653;
    var radius = 23 * Math.sqrt(index + 1);
    node.x = Math.cos(angle) * radius;
    node.y = Math.sin(angle) * radius;
    node.vx = 0;
    node.vy = 0;
  }
  allNodes.forEach(seedPosition);

  function kickSimulation() {
    alpha = Math.max(alpha, 0.22);
    if (!animationFrame) animationFrame = window.requestAnimationFrame(animate);
  }

  function stopLayoutTransition() {
    if (layoutAnimationFrame) {
      window.cancelAnimationFrame(layoutAnimationFrame);
      layoutAnimationFrame = 0;
    }
  }

  function transitionToPositions(targets) {
    stopLayoutTransition();
    if (!targets.length) {
      draw();
      return;
    }
    if (animationFrame) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
    alpha = 0;
    var starts = nodes.map(function (node) {
      return { x: node.x, y: node.y };
    });
    autoFit = true;
    var view = computeFit(targets) || { zoom: zoom, panX: panX, panY: panY };
    var targetZoom = view.zoom;
    var targetPanX = view.panX;
    var targetPanY = view.panY;
    var startZoom = zoom;
    var startPanX = panX;
    var startPanY = panY;
    var startedAt = null;
    var duration = 720;

    function animateTransition(timestamp) {
      if (startedAt === null) startedAt = timestamp;
      var progress = Math.min(1, (timestamp - startedAt) / duration);
      var eased = progress * progress * (3 - 2 * progress);
      zoom = startZoom + (targetZoom - startZoom) * eased;
      panX = startPanX + (targetPanX - startPanX) * eased;
      panY = startPanY + (targetPanY - startPanY) * eased;
      nodes.forEach(function (node, index) {
        node.x = starts[index].x + (targets[index].x - starts[index].x) * eased;
        node.y = starts[index].y + (targets[index].y - starts[index].y) * eased;
        node.vx = 0;
        node.vy = 0;
      });
      draw();
      if (progress < 1) {
        layoutAnimationFrame = window.requestAnimationFrame(animateTransition);
      } else {
        layoutAnimationFrame = 0;
        nodes.forEach(function (node, index) {
          node.x = targets[index].x;
          node.y = targets[index].y;
        });
        zoom = targetZoom;
        panX = targetPanX;
        panY = targetPanY;
        draw();
      }
    }
    layoutAnimationFrame = window.requestAnimationFrame(animateTransition);
  }

  function stepSimulation() {
    var forces = nodes.map(function () { return { x: 0, y: 0 }; });
    var nodeIndexes = new Map(nodes.map(function (node, index) { return [node, index]; }));

    edges.forEach(function (edge) {
      var sourceIndex = nodeIndexes.get(edge.source);
      var targetIndex = nodeIndexes.get(edge.target);
      var dx = edge.target.x - edge.source.x;
      var dy = edge.target.y - edge.source.y;
      var distance = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      var force = (distance - forceSettings.linkDistance) * 0.003 * forceSettings.linkStrength * alpha;
      var fx = dx / distance * force;
      var fy = dy / distance * force;
      forces[sourceIndex].x += fx;
      forces[sourceIndex].y += fy;
      forces[targetIndex].x -= fx;
      forces[targetIndex].y -= fy;
    });

    for (var i = 0; i < nodes.length; i += 1) {
      for (var j = i + 1; j < nodes.length; j += 1) {
        var dx = nodes[j].x - nodes[i].x;
        var dy = nodes[j].y - nodes[i].y;
        var distanceSquared = Math.max(25, dx * dx + dy * dy);
        var distance = Math.sqrt(distanceSquared);
        var force = Math.min(1.2, forceSettings.repulsion * 110 / distanceSquared) * alpha;
        var fx = dx / distance * force;
        var fy = dy / distance * force;
        forces[i].x -= fx;
        forces[i].y -= fy;
        forces[j].x += fx;
        forces[j].y += fy;
      }
    }

    nodes.forEach(function (node, index) {
      var force = forces[index];
      var distanceFromCenter = Math.sqrt(node.x * node.x + node.y * node.y) || 1;
      var degreeRatio = maximumDegree ? Math.sqrt(node.degree / maximumDegree) : 0;
      var targetRadius = 45 + (1 - degreeRatio) * 340;
      var radialForce = (distanceFromCenter - targetRadius) * forceSettings.center * 0.004;
      force.x -= node.x / distanceFromCenter * radialForce;
      force.y -= node.y / distanceFromCenter * radialForce;
      node.vx = (node.vx + force.x) * 0.82;
      node.vy = (node.vy + force.y) * 0.82;
      node.x += node.vx;
      node.y += node.vy;
    });
    alpha *= 0.985;
  }

  function worldToScreen(node) {
    return {
      x: width / 2 + panX + node.x * zoom,
      y: height / 2 + panY + node.y * zoom
    };
  }

  function draw() {
    if (!width || !height) return;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(width / 2 + panX, height / 2 + panY);
    context.scale(zoom, zoom);

    edges.forEach(function (edge) {
      var isRelated = relatedIds && relatedIds.has(edge.source.id) && relatedIds.has(edge.target.id);
      context.beginPath();
      context.moveTo(edge.source.x, edge.source.y);
      context.lineTo(edge.target.x, edge.target.y);
      if (edge.group) {
        context.strokeStyle = withAlpha(groupColor(edge.group), relatedIds ? (isRelated ? 0.8 : 0.08) : 0.45);
        context.lineWidth = isRelated ? 2 : 1.5;
      } else {
        context.strokeStyle = relatedIds
          ? (isRelated ? 'rgba(77, 134, 101, 0.72)' : 'rgba(151, 160, 153, 0.1)')
          : 'rgba(133, 145, 137, 0.34)';
        context.lineWidth = isRelated ? 1.5 : 1;
      }
      context.setLineDash(edge.relation ? [5, 4] : []);
      context.stroke();
      context.setLineDash([]);
    });

    nodes.forEach(function (node) {
      var isActive = node === activeNode || node === hoveredNode;
      var isRelated = !relatedIds || relatedIds.has(node.id);
      var radius = node.radius;
      context.globalAlpha = isRelated ? 1 : 0.16;
      context.beginPath();
      context.arc(node.x, node.y, radius + (node === activeNode ? 2 : 0), 0, Math.PI * 2);
      var nodeColor = node.type === 'group' ? groupColor(node)
        : node.type === 'tag' ? (node.group ? groupColor(node.group) : '#929a96') : '#6fa982';
      context.fillStyle = nodeColor;
      context.fill();
      if (node.type === 'group') {
        context.strokeStyle = '#ffffff';
        context.lineWidth = 2;
        context.stroke();
      }
      if (isActive) {
        context.strokeStyle = node.type === 'post' ? '#39734f' : '#4b524e';
        context.lineWidth = 1.5;
        context.stroke();
      }
      context.globalAlpha = isRelated ? 1 : 0.16;
      if (node.type !== 'post' || isActive) {
        context.font = labelFont(node);
        context.fillStyle = node.type === 'group' ? nodeColor : node.type === 'tag' ? '#656d68' : '#426b50';
        context.textAlign = 'left';
        context.textBaseline = 'middle';
        context.fillText(node.label, node.x + radius + 5, node.y);
      }
      context.globalAlpha = 1;
    });
    context.restore();

    if (popoverNode) positionPopover(popoverNode);
  }

  function animate() {
    stepSimulation();
    if (autoFit) followFit();
    draw();
    if (alpha > 0.015) {
      animationFrame = window.requestAnimationFrame(animate);
    } else {
      alpha = 0;
      animationFrame = 0;
      if (autoFit) fitGraph();
    }
  }

  function resizeCanvas() {
    var rect = wrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    if (initialized) fitGraph();
    else {
      initialized = true;
      kickSimulation();
    }
    draw();
  }

  var FIT_PADDING = 24;
  var MIN_FIT_ZOOM = 0.08;
  function labelFont(node) {
    return node.type === 'group' ? '700 14px system-ui, sans-serif'
      : node.type === 'tag' ? '12px system-ui, sans-serif' : '11px system-ui, sans-serif';
  }
  function labelWidth(node) {
    if (node.type === 'post') return 0;
    if (node.labelWidthFor !== node.label) {
      context.save();
      context.font = labelFont(node);
      node.labelWidth = context.measureText(node.label).width;
      context.restore();
      node.labelWidthFor = node.label;
    }
    return node.labelWidth;
  }
  // View (zoom, pan) that shows every node, its circle and its label.
  function computeFit(positions) {
    if (!width || !height || !nodes.length) return null;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    nodes.forEach(function (node, index) {
      var position = positions ? positions[index] : node;
      var radius = node.radius || 4;
      minX = Math.min(minX, position.x - radius);
      maxX = Math.max(maxX, position.x + radius + (labelWidth(node) ? 5 + labelWidth(node) : 0));
      minY = Math.min(minY, position.y - Math.max(radius, 9));
      maxY = Math.max(maxY, position.y + Math.max(radius, 9));
    });
    var graphWidth = Math.max(120, maxX - minX);
    var graphHeight = Math.max(90, maxY - minY);
    var fitZoom = Math.max(MIN_FIT_ZOOM, Math.min(4, Math.min(
      (width - FIT_PADDING * 2) / graphWidth,
      (height - FIT_PADDING * 2) / graphHeight
    )));
    return {
      zoom: fitZoom,
      panX: -((minX + maxX) / 2) * fitZoom,
      panY: -((minY + maxY) / 2) * fitZoom
    };
  }

  function fitGraph() {
    autoFit = true;
    var view = computeFit();
    if (!view) return;
    zoom = view.zoom;
    panX = view.panX;
    panY = view.panY;
    draw();
  }

  // Ease the view toward the fitted one while the simulation is still moving nodes.
  function followFit() {
    var view = computeFit();
    if (!view) return;
    var ease = 0.18;
    zoom += (view.zoom - zoom) * ease;
    panX += (view.panX - panX) * ease;
    panY += (view.panY - panY) * ease;
  }

  function screenToWorld(x, y) {
    return {
      x: (x - width / 2 - panX) / zoom,
      y: (y - height / 2 - panY) / zoom
    };
  }

  function findNodeAt(x, y) {
    var point = screenToWorld(x, y);
    for (var i = nodes.length - 1; i >= 0; i -= 1) {
      var node = nodes[i];
      var dx = point.x - node.x;
      var dy = point.y - node.y;
      if (dx * dx + dy * dy < Math.pow(node.radius + 9 / zoom, 2)) return node;
    }
    return null;
  }

  function setActiveNode(node) {
    activeNode = node;
    relatedIds = null;
    if (node) {
      relatedIds = new Set([node.id]);
      edges.forEach(function (edge) {
        if (edge.source === node) relatedIds.add(edge.target.id);
        if (edge.target === node) relatedIds.add(edge.source.id);
      });
    }
    draw();
  }

  function createLink(post) {
    var link = document.createElement('a');
    link.href = post.href;
    link.textContent = post.label;
    return link;
  }

  function openPopover(node) {
    popoverContent.replaceChildren();
    popoverNode = node;
    setActiveNode(node);

    var heading = document.createElement('h3');
    heading.textContent = node.label;
    popoverContent.appendChild(heading);

    if (node.type === 'group') {
      var groupSummary = document.createElement('p');
      groupSummary.className = 'tags-graph-popover-summary';
      groupSummary.textContent = '상위 묶음 · 키워드 ' + node.children.length + '개 · 글 ' + node.postCount + '편';
      popoverContent.appendChild(groupSummary);
      var tagList = document.createElement('ul');
      node.children.slice().sort(function (a, b) { return b.posts.length - a.posts.length; }).forEach(function (tag) {
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.href = tag.href;
        link.textContent = tag.label + ' (' + tag.posts.length + ')';
        item.appendChild(link);
        tagList.appendChild(item);
      });
      popoverContent.appendChild(tagList);
    } else if (node.type === 'tag') {
      var summary = document.createElement('p');
      summary.className = 'tags-graph-popover-summary';
      summary.textContent = (node.group ? node.group.label + ' › ' : '') + '연결된 글 ' + node.posts.length + '편';
      popoverContent.appendChild(summary);

      var list = document.createElement('ul');
      node.posts.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6)
        .forEach(function (post) {
          var item = document.createElement('li');
          item.appendChild(createLink(post));
          list.appendChild(item);
        });
      popoverContent.appendChild(list);

      if (node.relatedConcepts && node.relatedConcepts.length) {
        var relatedSummary = document.createElement('p');
        relatedSummary.className = 'tags-graph-popover-summary';
        relatedSummary.textContent = '관련 개념: ' + node.relatedConcepts.map(function (other) { return other.label; }).join(', ');
        popoverContent.appendChild(relatedSummary);
      }

      if (node.href) {
        var allPosts = document.createElement('a');
        allPosts.className = 'tags-graph-popover-all';
        allPosts.href = node.href;
        allPosts.textContent = '전체 글 보기 ↗';
        popoverContent.appendChild(allPosts);
      }
    } else {
      var date = document.createElement('p');
      date.className = 'tags-graph-popover-summary';
      date.textContent = node.displayDate;
      popoverContent.appendChild(date);

      var readLink = createLink(node);
      readLink.className = 'tags-graph-popover-all';
      readLink.appendChild(document.createTextNode(' ↗'));
      popoverContent.appendChild(readLink);
    }

    popover.hidden = false;
    positionPopover(node);
    closeButton.focus({ preventScroll: true });
  }

  function positionPopover(node) {
    if (popover.hidden || !node) return;
    var point = worldToScreen(node);
    var left = point.x + 14;
    var top = point.y + 14;
    var popoverWidth = popover.offsetWidth;
    var popoverHeight = popover.offsetHeight;
    if (left + popoverWidth > width - 8) left = point.x - popoverWidth - 14;
    if (top + popoverHeight > height - 8) top = point.y - popoverHeight - 14;
    popover.style.left = Math.max(8, Math.min(width - popoverWidth - 8, left)) + 'px';
    popover.style.top = Math.max(8, Math.min(height - popoverHeight - 8, top)) + 'px';
  }

  function closePopover(restoreFocus) {
    popover.hidden = true;
    popoverNode = null;
    setActiveNode(null);
    if (restoreFocus) canvas.focus({ preventScroll: true });
  }

  function zoomAt(factor, x, y) {
    autoFit = false;
    var point = screenToWorld(x, y);
    zoom = Math.max(MIN_FIT_ZOOM, Math.min(6, zoom * factor));
    panX = x - width / 2 - point.x * zoom;
    panY = y - height / 2 - point.y * zoom;
    draw();
  }

  function moveKeyboardSelection(direction) {
    if (!activeNode) {
      setActiveNode(nodes[0]);
      return;
    }
    var candidates = nodes.map(function (node) {
      var dx = node.x - activeNode.x;
      var dy = node.y - activeNode.y;
      var primary = direction === 'left' || direction === 'right' ? dx : dy;
      var cross = direction === 'left' || direction === 'right' ? dy : dx;
      if ((direction === 'left' && primary >= 0) || (direction === 'right' && primary <= 0) ||
          (direction === 'up' && primary >= 0) || (direction === 'down' && primary <= 0)) return null;
      return { node: node, score: Math.abs(primary) + Math.abs(cross) * 2.5 };
    }).filter(Boolean).sort(function (a, b) { return a.score - b.score; });
    if (candidates[0]) setActiveNode(candidates[0].node);
  }

  function nodeDegree(node) {
    return node.degree;
  }

  function setPosition(node, x, y) {
    node.x = x;
    node.y = y;
    node.vx = 0;
    node.vy = 0;
  }

  function arrangeByDegree() {
    var groups = new Map();
    nodes.forEach(function (node) {
      var degree = nodeDegree(node);
      if (!groups.has(degree)) groups.set(degree, []);
      groups.get(degree).push(node);
    });
    var degrees = Array.from(groups.keys()).sort(function (a, b) { return b - a; });
    degrees.forEach(function (degree, ringIndex) {
      var group = groups.get(degree).sort(function (a, b) { return a.id.localeCompare(b.id); });
      var radius = degrees.length === 1 ? 0 : 55 + ringIndex * 72;
      group.forEach(function (node, index) {
        var angle = -Math.PI / 2 + index * Math.PI * 2 / group.length;
        setPosition(node, Math.cos(angle) * radius, Math.sin(angle) * radius);
      });
    });
  }

  function arrangeOnCircle() {
    var orderedNodes = nodes.slice().sort(function (a, b) {
      return nodeDegree(b) - nodeDegree(a) || a.type.localeCompare(b.type) || a.id.localeCompare(b.id);
    });
    // About 16px of arc per node, so the ring stays a reasonable size as posts are added.
    var radius = Math.max(180, orderedNodes.length * 16 / (Math.PI * 2));
    orderedNodes.forEach(function (node, index) {
      var angle = -Math.PI / 2 + index * Math.PI * 2 / orderedNodes.length;
      setPosition(node, Math.cos(angle) * radius, Math.sin(angle) * radius);
    });
  }

  function arrangeTagClusters() {
    var postAngles = new Map();
    var postsRadius = Math.max(210, postNodes.length * 18 / (Math.PI * 2));
    postNodes.forEach(function (post, index) {
      var angle = -Math.PI / 2 + index * Math.PI * 2 / postNodes.length;
      postAngles.set(post, angle);
      setPosition(post, Math.cos(angle) * postsRadius, Math.sin(angle) * postsRadius);
    });

    var tagsByPost = new Map(postNodes.map(function (post) { return [post, []]; }));
    tagNodes.forEach(function (tag) {
      var parent = tag.posts[0];
      if (parent) tagsByPost.get(parent).push(tag);
    });
    tagsByPost.forEach(function (tags, post) {
      tags.sort(function (a, b) { return a.id.localeCompare(b.id); });
      var postAngle = postAngles.get(post);
      tags.forEach(function (tag, index) {
        var angle = postAngle + (index - (tags.length - 1) / 2) * 0.32;
        var offset = 65 + Math.min(35, tag.posts.length * 8);
        setPosition(tag, post.x + Math.cos(angle) * offset, post.y + Math.sin(angle) * offset);
      });
    });
    groupNodes.forEach(function (groupNode) {
      var x = 0, y = 0;
      groupNode.children.forEach(function (tag) { x += tag.x; y += tag.y; });
      setPosition(groupNode, x / groupNode.children.length * 1.15, y / groupNode.children.length * 1.15);
    });
  }

  function arrangeByGroups() {
    if (!groupNodes.length) {
      arrangeTagClusters();
      return;
    }
    var ungrouped = tagNodes.filter(function (tag) { return !tag.group; });
    var ringRadius = Math.max(300, groupNodes.length * 70);
    groupNodes.forEach(function (groupNode, index) {
      var angle = -Math.PI / 2 + index * Math.PI * 2 / groupNodes.length;
      setPosition(groupNode, Math.cos(angle) * ringRadius, Math.sin(angle) * ringRadius);
      var children = groupNode.children;
      var childRadius = 60 + children.length * 6;
      children.forEach(function (tag, childIndex) {
        var childAngle = angle + childIndex * Math.PI * 2 / children.length;
        setPosition(tag, groupNode.x + Math.cos(childAngle) * childRadius, groupNode.y + Math.sin(childAngle) * childRadius);
      });
    });
    ungrouped.forEach(function (tag, index) {
      var angle = index * Math.PI * 2 / Math.max(1, ungrouped.length);
      setPosition(tag, Math.cos(angle) * 60, Math.sin(angle) * 60);
    });
    // Each post sits between its tags, pulled slightly toward the middle so it does not cover them.
    var tagsByPost = new Map(postNodes.map(function (post) { return [post, []]; }));
    tagNodes.forEach(function (tag) {
      tag.posts.forEach(function (post) { tagsByPost.get(post).push(tag); });
    });
    postNodes.forEach(function (post, index) {
      var tags = tagsByPost.get(post);
      var jitterAngle = index * 2.399963229728653;
      if (!tags.length) {
        setPosition(post, Math.cos(jitterAngle) * 30, Math.sin(jitterAngle) * 30);
        return;
      }
      var x = 0, y = 0;
      tags.forEach(function (tag) { x += tag.x; y += tag.y; });
      x = x / tags.length * 0.82;
      y = y / tags.length * 0.82;
      setPosition(post, x + Math.cos(jitterAngle) * 14, y + Math.sin(jitterAngle) * 14);
    });
  }

  function relayout(mode) {
    layoutMode = mode;
    popover.hidden = true;
    popoverNode = null;
    setActiveNode(null);
    if (mode === 'force') {
      stopLayoutTransition();
      autoFit = true;
      alpha = 1;
      kickSimulation();
    } else {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
      var targets = nodes.map(function (node) { return { x: node.x, y: node.y }; });
      var savedPositions = nodes.map(function (node) { return { x: node.x, y: node.y }; });
      if (mode === 'radial') arrangeByDegree();
      else if (mode === 'circle') arrangeOnCircle();
      else if (mode === 'clusters') arrangeTagClusters();
      else if (mode === 'groups') arrangeByGroups();
      nodes.forEach(function (node, index) {
        targets[index] = { x: node.x, y: node.y };
        node.x = savedPositions[index].x;
        node.y = savedPositions[index].y;
      });
      transitionToPositions(targets);
    }
  }

  canvas.addEventListener('pointerdown', function (event) {
    if (event.button !== 0) return;
    var rect = canvas.getBoundingClientRect();
    pointer = {
      id: event.pointerId,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      lastX: event.clientX - rect.left,
      lastY: event.clientY - rect.top,
      node: findNodeAt(event.clientX - rect.left, event.clientY - rect.top),
      moved: false
    };
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', function (event) {
    var rect = canvas.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;
    if (!pointer || pointer.id !== event.pointerId) {
      hoveredNode = findNodeAt(x, y);
      canvas.style.cursor = hoveredNode ? 'pointer' : 'grab';
      draw();
      return;
    }
    var dx = x - pointer.lastX;
    var dy = y - pointer.lastY;
    if (Math.abs(x - pointer.x) + Math.abs(y - pointer.y) > 4) pointer.moved = true;
    if (pointer.moved) autoFit = false;
    if (pointer.moved && pointer.node) {
      var point = screenToWorld(x, y);
      pointer.node.x = point.x;
      pointer.node.y = point.y;
      pointer.node.vx = 0;
      pointer.node.vy = 0;
      kickSimulation();
    } else if (pointer.moved) {
      panX += dx;
      panY += dy;
    }
    pointer.lastX = x;
    pointer.lastY = y;
    draw();
  });

  function finishPointer(event) {
    if (!pointer || pointer.id !== event.pointerId) return;
    if (pointer.node && !pointer.moved) openPopover(pointer.node);
    else if (!pointer.node && !pointer.moved) {
      closePopover();
      hoveredNode = null;
    } else if (pointer.node) {
      pointer.node.vx = 0;
      pointer.node.vy = 0;
      kickSimulation();
    }
    pointer = null;
    draw();
  }
  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', finishPointer);

  canvas.addEventListener('wheel', function (event) {
    event.preventDefault();
    var rect = canvas.getBoundingClientRect();
    zoomAt(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX - rect.left, event.clientY - rect.top);
  }, { passive: false });

  canvas.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !popover.hidden) {
      closePopover(true);
      return;
    }
    var directions = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
    if (directions[event.key]) {
      event.preventDefault();
      moveKeyboardSelection(directions[event.key]);
    } else if ((event.key === 'Enter' || event.key === ' ') && activeNode) {
      event.preventDefault();
      openPopover(activeNode);
    }
  });

  closeButton.addEventListener('click', function () { closePopover(true); });
  document.addEventListener('pointerdown', function (event) {
    if (!popover.hidden && !popover.contains(event.target) && event.target !== canvas) closePopover();
  });

  graphView.querySelectorAll('[data-graph-action]').forEach(function (button) {
    button.addEventListener('click', function () {
      if (!initialized) resizeCanvas();
      if (!width || !height) return;
      var action = button.dataset.graphAction;
      if (action === 'zoom-in') zoomAt(1.25, width / 2, height / 2);
      else if (action === 'zoom-out') zoomAt(0.8, width / 2, height / 2);
      else if (action === 'fit') fitGraph();
      else if (action === 'relayout') relayout(layoutSelect.value);
      else if (action === 'reset') {
        popover.hidden = true;
        popoverNode = null;
        setActiveNode(null);
        fitGraph();
      }
    });
  });

  var groupFilterPanel = document.getElementById('tags-graph-group-filter');
  var groupFilterList = document.getElementById('tags-graph-group-list');
  function onGroupFilterChanged() {
    applyVisibility();
    if (activeNode && nodes.indexOf(activeNode) === -1) {
      popover.hidden = true;
      popoverNode = null;
      setActiveNode(null);
    }
    autoFit = true;
    if (layoutMode === 'force') kickSimulation();
    else fitGraph();
    draw();
  }
  function renderGroupFilter() {
    if (!groupFilterPanel || !groupFilterList) return;
    var options = groupNodes.map(function (groupNode) {
      return { id: groupNode.id, label: groupNode.label, color: groupColor(groupNode), count: groupNode.children.length };
    });
    var ungroupedCount = tagNodes.filter(function (tag) { return !tag.group; }).length;
    if (ungroupedCount) options.push({ id: OTHER_GROUP, label: '기타', color: '#929a96', count: ungroupedCount });
    groupFilterPanel.hidden = graphSource !== 'tags' || !options.length;
    groupFilterList.replaceChildren();
    options.forEach(function (option, index) {
      var label = document.createElement('label');
      label.className = 'tags-graph-group-option';
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.id = 'graph-group-filter-' + index;
      input.checked = !hiddenGroups.has(option.id);
      input.addEventListener('change', function () {
        if (input.checked) hiddenGroups.delete(option.id);
        else hiddenGroups.add(option.id);
        onGroupFilterChanged();
      });
      var swatch = document.createElement('span');
      swatch.className = 'tags-graph-group-swatch';
      swatch.style.background = option.color;
      var name = document.createElement('span');
      name.className = 'tags-graph-group-name';
      name.textContent = option.label;
      var count = document.createElement('span');
      count.className = 'tags-graph-group-count';
      count.textContent = '키워드 ' + option.count;
      label.append(input, swatch, name, count);
      groupFilterList.appendChild(label);
    });
  }
  if (groupFilterPanel) {
    groupFilterPanel.querySelectorAll('[data-group-filter]').forEach(function (button) {
      button.addEventListener('click', function () {
        hiddenGroups.clear();
        if (button.dataset.groupFilter === 'none') {
          groupNodes.forEach(function (groupNode) { hiddenGroups.add(groupNode.id); });
          if (tagNodes.some(function (tag) { return !tag.group; })) hiddenGroups.add(OTHER_GROUP);
        }
        renderGroupFilter();
        onGroupFilterChanged();
      });
    });
  }
  renderGroupFilter();

  var sourceSelect = document.getElementById('tags-graph-source');
  var legendKeyword = graphView.querySelector('.tags-graph-legend .tag-node-key');
  if (sourceSelect) {
    sourceSelect.addEventListener('change', function () {
      buildGraph(sourceSelect.value);
      renderGroupFilter();
      allNodes.forEach(seedPosition);
      applyNodeSizes();
      var groupLegend = graphView.querySelector('.tags-graph-legend .group-legend');
      if (groupLegend) groupLegend.hidden = sourceSelect.value === 'concepts';
      if (legendKeyword && legendKeyword.nextSibling) {
        legendKeyword.nextSibling.textContent = sourceSelect.value === 'concepts' ? '개념 (점선: 개념 간 관계)' : '태그';
      }
      relayout(layoutSelect.value);
    });
  }

  layoutSelect.addEventListener('change', function () {
    relayout(layoutSelect.value);
  });

  graphView.querySelectorAll('[data-setting]').forEach(function (input) {
    var setting = input.dataset.setting;
    var output = graphView.querySelector('[data-setting-output="' + setting + '"]');
    input.addEventListener('input', function () {
      forceSettings[setting === 'link-strength' ? 'linkStrength' :
        setting === 'link-distance' ? 'linkDistance' : setting] = Number(input.value);
      if (output) output.value = setting === 'link-distance'
        ? input.value
        : Number(input.value).toFixed(2);
      if (layoutMode !== 'force') {
        layoutMode = 'force';
        layoutSelect.value = 'force';
        relayout('force');
      } else {
        autoFit = true;
        kickSimulation();
      }
    });
  });

  graphView.querySelectorAll('[data-node-size]').forEach(function (input) {
    var dimension = input.dataset.nodeSize;
    var output = graphView.querySelector('[data-size-output="' + dimension + '"]');
    input.addEventListener('input', function () {
      var value = Number(input.value);
      var otherDimension = dimension === 'min' ? 'max' : 'min';
      var otherInput = graphView.querySelector('[data-node-size="' + otherDimension + '"]');
      var otherOutput = graphView.querySelector('[data-size-output="' + otherDimension + '"]');

      if (dimension === 'min' && value > nodeSize.max) {
        nodeSize.max = value;
        otherInput.value = String(value);
        otherOutput.value = String(value);
      } else if (dimension === 'max' && value < nodeSize.min) {
        nodeSize.min = value;
        otherInput.value = String(value);
        otherOutput.value = String(value);
      }

      nodeSize[dimension] = value;
      if (output) output.value = String(value);
      applyNodeSizes();
      draw();
    });
  });

  toggle.addEventListener('change', function () {
    listView.hidden = toggle.checked;
    graphView.hidden = !toggle.checked;
    if (toggle.checked) {
      resizeCanvas();
      canvas.focus({ preventScroll: true });
    } else if (!popover.hidden) {
      popover.hidden = true;
      popoverNode = null;
    }
  });

  window.addEventListener('resize', function () {
    if (toggle.checked) resizeCanvas();
  });
})();
