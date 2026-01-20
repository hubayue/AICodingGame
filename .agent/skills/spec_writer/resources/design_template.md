# Design: [Feature Name]

## 1. Architecture (架构)
> High-level overview of modules and interactions.
> 模块和交互的高层概述。

### Component Diagram (Mermaid)
```mermaid
graph TD
    A[Client] --> B[Controller]
    B --> C[Service]
    C --> D[Database]
```

## 2. Data Structures (数据结构)
> Define schemas, database tables, or key classes.

### 2.1 Schema: `ExampleType`
```csharp
public class ExampleType {
    public int Id;
    public string Name;
}
```

## 3. Interfaces / APIs (接口)
> Define function signatures or network protocols.

- `MethodName(param1, param2) -> Result`
  - **Input**: ...
  - **Output**: ...

## 4. Logic Flow (逻辑流程)
> Serious logic requires sequence diagrams.

### 4.1 [Scenario Name] Sequence
```mermaid
sequenceDiagram
    participant User
    participant System
    User->>System: Action
    System-->>User: Response
```

## 5. Security & Performance (安全与性能)
- **Security**: ...
- **Performance**: ...
