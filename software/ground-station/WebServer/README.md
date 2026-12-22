# Web Server

## Installation and Setup

1. Create a python virtual environment in project root
```bash
python -m venv venv
```
2. Activate the environment (mind the differing commands between Linux and Windows)
```bash
# Linux
source path/to/venv/bin/activate

# Windows
path\to\venv\Scripts\activate
```

3. Install all dependencies from [requirements.txt](./requirements.txt)
```bash
pip install -r requirements.txt
```
> *Note: To update the requirements file, run this command while the virtual environment is activated.*
> ```bash
> pip freeze > requirements.txt
> ```

## Usage

### Running the Webserver

Currently, the webserver only runs on localhost. But after configuring the Raspberry Pi it should allow anyone on its local network to connect to it.

To run the server, run this command:
```bash
uvicorn server:app
```
The flag *--reload* may be used to automatically restart the server when changes have been made to the script.

The webpage should then be available at: http://localhost:8000/

### Sending and receiving data

The server has an API that allows for updating of its stored values (more info about this under [Docs/FastAPI](#fastapi)). During normal operations, the radio script under ```/radio_com``` be ran. It will update the webserver when new messages arrive, and send outgoing messages to the respective systems.

> Note: Radio communication is not yet finalized, and as such no script exists to handle it... yet.

However, the webserver is not dependent on hardware, and may be updated manually or programatically via HTTP PUT-requests. Inside ```/test``` are some test scripts that may be ran locally, without access to the physical hardware.

## Docs

### FastAPI

FastAPI is used to implement a RESTful API on the server. The server will host all files in the ```static```-folder (so don't put stuff in there willy nilly, please). These files may be gathered via HTTP-GET requests, and will therefore be displayed in a web browser! Connections to http://localhost:8000 will be rerouted to the index file at http://localhost:8000/static/index.html.

Values on the server may be updated via HTTP-PUT requests. The payload of the message is just an object containing the fields of the SystemData dataclass. It may omit values, or have nulled values. This is an example of a valid payload:

```json
{
    "temperature": 25.0,
    "battery": 100
}
```


All set values will then be set on the server, and and the server will the send this update to all connected clients. The URL endpoint for put requests is http://localhost:8000/api/data

The FastAPI library also has a built in overview and interactive documentation. When the server is running, go to http://localhost:8000/docs

### WebSockets

Communication between the server and open dashboards (a webpage/client) is done using WebSockets. When the webpage is initialized, it attempts to connect to the WebSocket interface of the server. If successful, a WebSocket connection is established!

The client may send messages to the server, and vice versa. These messages must be formatted as JSON and follow this format:

```json
{
    "msg_type": "",
    "data": {}
}
```

Where ```msg_type``` is the type of message, and ```data``` is the data (payload) of the message. Here is an example of a valid message sent from the server to clients:

```json
{
    "msg_type": "update_data",
    "data": {
        "state": "ascending",
        "battery": 100
    }
}
```

Recieved messages will be processed locally, which allows for flexible communication between server and clients.