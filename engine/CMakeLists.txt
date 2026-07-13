cmake_minimum_required(VERSION 3.10)
project(GobangAI VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# 引擎库
add_library(gobang_engine
    src/board.cpp
    src/evaluate.cpp
    src/ai.cpp
)

target_include_directories(gobang_engine PUBLIC include)

# CLI 可执行文件
add_executable(gobang_cli src/main.cpp)
target_link_libraries(gobang_cli gobang_engine)
target_include_directories(gobang_cli PRIVATE include)
