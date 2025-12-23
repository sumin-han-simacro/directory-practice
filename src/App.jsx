import { useState, useRef } from 'react';
import {
  ControlledTreeEnvironment,
  Tree,
} from 'react-complex-tree';
import 'react-complex-tree/lib/style-modern.css';
import './App.css';

// 초기 트리 데이터
const initialItems = {
  root: {
    index: 'root',
    isFolder: true,
    children: ['documents', 'pictures', 'music'],
    data: 'Root',
  },
  documents: {
    index: 'documents',
    isFolder: true,
    children: ['resume', 'report', 'notes'],
    data: '📁 문서',
  },
  resume: {
    index: 'resume',
    isFolder: false,
    children: [],
    data: '📄 이력서.pdf',
    size: '245 KB',
    modified: '2024-12-20',
  },
  report: {
    index: 'report',
    isFolder: false,
    children: [],
    data: '📄 보고서.docx',
    size: '1.2 MB',
    modified: '2024-12-18',
  },
  notes: {
    index: 'notes',
    isFolder: true,
    children: ['note1', 'note2'],
    data: '📁 메모',
  },
  note1: {
    index: 'note1',
    isFolder: false,
    children: [],
    data: '📝 아이디어.txt',
    size: '12 KB',
    modified: '2024-12-22',
  },
  note2: {
    index: 'note2',
    isFolder: false,
    children: [],
    data: '📝 할일목록.txt',
    size: '8 KB',
    modified: '2024-12-23',
  },
  pictures: {
    index: 'pictures',
    isFolder: true,
    children: ['vacation', 'family'],
    data: '📁 사진',
  },
  vacation: {
    index: 'vacation',
    isFolder: false,
    children: [],
    data: '🖼️ 휴가사진.jpg',
    size: '3.5 MB',
    modified: '2024-11-15',
  },
  family: {
    index: 'family',
    isFolder: false,
    children: [],
    data: '🖼️ 가족사진.png',
    size: '2.8 MB',
    modified: '2024-10-05',
  },
  music: {
    index: 'music',
    isFolder: true,
    children: ['song1', 'song2', 'song3'],
    data: '📁 음악',
  },
  song1: {
    index: 'song1',
    isFolder: false,
    children: [],
    data: '🎵 좋아하는노래.mp3',
    size: '4.2 MB',
    modified: '2024-12-01',
  },
  song2: {
    index: 'song2',
    isFolder: false,
    children: [],
    data: '🎵 클래식.mp3',
    size: '8.1 MB',
    modified: '2024-11-20',
  },
  song3: {
    index: 'song3',
    isFolder: false,
    children: [],
    data: '🎵 팝송.mp3',
    size: '3.9 MB',
    modified: '2024-12-10',
  },
};

// 폴더 내 파일 목록 가져오기
function getFilesInFolder(items, folderId) {
  const folder = items[folderId];
  if (!folder?.children) return [];
  
  return folder.children
    .map(childId => items[childId])
    .filter(Boolean);
}

// 부모 폴더 찾기
function findParentFolder(items, itemId) {
  for (const [key, item] of Object.entries(items)) {
    if (item.children?.includes(itemId)) {
      return key;
    }
  }
  return null;
}

function App() {
  const [items, setItems] = useState(initialItems);
  const [selectedFolder, setSelectedFolder] = useState('documents');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [expandedItems, setExpandedItems] = useState(['documents', 'pictures', 'music', 'notes']);
  const [focusedItem, setFocusedItem] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [dragOverFolder, setDragOverFolder] = useState(null);
  
  const draggedItem = useRef(null);

  const filesInFolder = getFilesInFolder(items, selectedFolder);
  const currentFolder = items[selectedFolder];

  // 파일 클릭 핸들러
  const handleFileClick = (file, e) => {
    if (e.ctrlKey || e.metaKey) {
      setSelectedFiles(prev => 
        prev.includes(file.index) 
          ? prev.filter(id => id !== file.index)
          : [...prev, file.index]
      );
    } else {
      setSelectedFiles([file.index]);
    }
  };

  // 드래그 시작 (파일 목록에서)
  const handleDragStart = (e, file) => {
    draggedItem.current = file.index;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', file.index);
    
    // 드래그 이미지 커스터마이징
    const dragImage = document.createElement('div');
    dragImage.className = 'drag-ghost';
    dragImage.textContent = file.data;
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 0, 0);
    setTimeout(() => dragImage.remove(), 0);
  };

  // 드래그 종료
  const handleDragEnd = () => {
    draggedItem.current = null;
    setDragOverFolder(null);
  };

  // 아이템을 다른 폴더로 이동
  const moveItemToFolder = (itemId, targetFolderId) => {
    const sourceFolder = findParentFolder(items, itemId);
    
    // 같은 폴더면 무시
    if (sourceFolder === targetFolderId) return;
    
    // 자기 자신으로 이동 불가
    if (itemId === targetFolderId) return;
    
    // 대상이 폴더가 아니면 무시
    if (!items[targetFolderId]?.isFolder) return;

    setItems(prev => {
      const newItems = { ...prev };
      
      // 원래 폴더에서 제거
      if (sourceFolder) {
        newItems[sourceFolder] = {
          ...newItems[sourceFolder],
          children: newItems[sourceFolder].children.filter(id => id !== itemId),
        };
      }
      
      // 새 폴더에 추가
      newItems[targetFolderId] = {
        ...newItems[targetFolderId],
        children: [...newItems[targetFolderId].children, itemId],
      };
      
      return newItems;
    });

    // 대상 폴더 자동 펼치기
    if (!expandedItems.includes(targetFolderId)) {
      setExpandedItems(prev => [...prev, targetFolderId]);
    }
  };

  // 트리 내부 드래그 앤 드롭 핸들러
  const handleDrop = (itemsToMove, target) => {
    const targetId = target.targetItem;
    
    // 폴더에 드롭하거나 아이템 사이에 드롭
    if (target.targetType === 'item' && items[targetId]?.isFolder) {
      // 폴더 위에 드롭 - 폴더 안으로 이동
      itemsToMove.forEach(itemId => {
        moveItemToFolder(itemId, targetId);
      });
    } else if (target.targetType === 'between-items') {
      // 아이템 사이에 드롭 - 부모 폴더 찾아서 그 위치에 삽입
      const parentId = target.parentItem;
      const insertIndex = target.childIndex;
      
      itemsToMove.forEach(itemId => {
        const sourceFolder = findParentFolder(items, itemId);
        
        // 같은 폴더 내 재정렬
        if (sourceFolder === parentId) {
          setItems(prev => {
            const newItems = { ...prev };
            const children = [...newItems[parentId].children];
            const currentIndex = children.indexOf(itemId);
            
            // 현재 위치에서 제거
            children.splice(currentIndex, 1);
            
            // 새 위치에 삽입 (현재 위치보다 뒤면 -1)
            const newIndex = currentIndex < insertIndex ? insertIndex - 1 : insertIndex;
            children.splice(newIndex, 0, itemId);
            
            newItems[parentId] = {
              ...newItems[parentId],
              children,
            };
            
            return newItems;
          });
        } else {
          // 다른 폴더로 이동
          moveItemToFolder(itemId, parentId);
        }
      });
    } else if (target.targetType === 'root') {
      // 루트에 드롭
      itemsToMove.forEach(itemId => {
        moveItemToFolder(itemId, 'root');
      });
    }
  };

  // 커스텀 트리 아이템 렌더러 (외부 드롭 지원 + 내부 드래그 유지)
  const renderItem = ({ item, title, arrow, context, children }) => {
    const isDropTarget = dragOverFolder === item.index && item.isFolder;
    const interactiveProps = context.interactiveElementProps;

    // 외부 드래그 + 내부 드래그 모두 처리하는 핸들러들
    const handleDragOver = (e) => {
      // 외부 드래그(파일 목록에서)일 때
      if (draggedItem.current && item.isFolder) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOverFolder(item.index);
      }
      // 내부 드래그도 항상 라이브러리 핸들러 호출
      interactiveProps.onDragOver?.(e);
    };

    const handleDragLeave = (e) => {
      if (draggedItem.current) {
        setDragOverFolder(null);
      }
      interactiveProps.onDragLeave?.(e);
    };

    const handleDrop = (e) => {
      // 외부 드래그(파일 목록에서)일 때
      if (draggedItem.current && item.isFolder) {
        e.preventDefault();
        moveItemToFolder(draggedItem.current, item.index);
        setDragOverFolder(null);
        return; // 외부 드래그면 여기서 종료
      }
      // 내부 드래그는 라이브러리 핸들러 호출
      interactiveProps.onDrop?.(e);
    };

    return (
      <li
        {...context.itemContainerWithChildrenProps}
        className="rct-tree-item-li"
      >
        <div
          {...context.itemContainerWithoutChildrenProps}
          {...interactiveProps}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rct-tree-item-title-container ${
            context.isSelected ? 'rct-tree-item-title-container-selected' : ''
          } ${context.isFocused ? 'rct-tree-item-title-container-focused' : ''} ${
            context.isDraggingOver ? 'rct-tree-item-title-container-dragging-over' : ''
          } ${isDropTarget ? 'drop-target' : ''}`}
        >
          {arrow}
          <span className="rct-tree-item-title">{title}</span>
        </div>
        {children}
      </li>
    );
  };

  return (
    <div className="app-container">
      <h1>🌳 React Complex Tree 예제</h1>
      <p className="description">
        오른쪽 파일을 드래그하여 왼쪽 폴더에 놓으면 이동됩니다
      </p>
      
      <div className="split-view">
        {/* 왼쪽: 트리 뷰 */}
        <div className="tree-panel">
          <div className="panel-header">
            <span>📂 폴더 탐색기</span>
          </div>
          <div className="tree-container">
            <ControlledTreeEnvironment
              items={items}
              getItemTitle={(item) => item.data}
              viewState={{
                'tree-1': {
                  expandedItems,
                  focusedItem,
                  selectedItems,
                },
              }}
              canDragAndDrop={true}
              canDropOnFolder={true}
              canReorderItems={true}
              onExpandItem={(item) => setExpandedItems(prev => [...prev, item.index])}
              onCollapseItem={(item) => setExpandedItems(prev => prev.filter(id => id !== item.index))}
              onFocusItem={(item) => setFocusedItem(item.index)}
              onSelectItems={(itemIds) => {
                setSelectedItems(itemIds);
                if (itemIds.length > 0) {
                  const selectedItem = items[itemIds[0]];
                  if (selectedItem?.isFolder) {
                    setSelectedFolder(itemIds[0]);
                    setSelectedFiles([]);
                  }
                }
              }}
              onDrop={handleDrop}
              renderItem={renderItem}
            >
              <Tree treeId="tree-1" rootItem="root" treeLabel="파일 탐색기" />
            </ControlledTreeEnvironment>
          </div>
        </div>

        {/* 오른쪽: 파일 목록 뷰 */}
        <div className="file-panel">
          <div className="panel-header">
            <span>{currentFolder?.data || '파일 목록'}</span>
            <span className="file-count">{filesInFolder.length}개 항목</span>
          </div>
          <div className="file-list">
            {filesInFolder.length === 0 ? (
              <div className="empty-folder">
                <span className="empty-icon">📭</span>
                <p>빈 폴더입니다</p>
              </div>
            ) : (
              <table className="file-table">
                <thead>
                  <tr>
                    <th>이름</th>
                    <th>크기</th>
                    <th>수정일</th>
                  </tr>
                </thead>
                <tbody>
                  {filesInFolder.map(file => (
                    <tr 
                      key={file.index}
                      className={`file-row ${selectedFiles.includes(file.index) ? 'selected' : ''}`}
                      onClick={(e) => handleFileClick(file, e)}
                      draggable
                      onDragStart={(e) => handleDragStart(e, file)}
                      onDragEnd={handleDragEnd}
                    >
                      <td className="file-name">
                        <span className="drag-handle">⠿</span>
                        <span className="file-icon">
                          {file.isFolder ? '📁' : ''}
                        </span>
                        {file.data}
                      </td>
                      <td className="file-size">{file.size || '-'}</td>
                      <td className="file-date">{file.modified || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          
          {selectedFiles.length > 0 && (
            <div className="selection-info">
              ✓ {selectedFiles.length}개 파일 선택됨
            </div>
          )}
        </div>
      </div>


    </div>
  );
}

export default App;
