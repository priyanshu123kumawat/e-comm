import "./AddCart.css";
import { FaRegTrashAlt } from "react-icons/fa";
import { FiMinus } from "react-icons/fi";
import React, { useState, useEffect, useContext } from 'react';
import { FaPlus } from "react-icons/fa6";
import { AuthContext } from "../store/auth";
import { useNavigate } from 'react-router-dom';
import { Table } from 'react-bootstrap';
import Payment from "../Payment";
import axios from 'axios';
import { Bounce, toast } from 'react-toastify';

const AddCart = () => {
    const [cartData, setCartData] = useState([]);
    const [nextPage, setNextPage] = useState(false);
    const navigate = useNavigate();

    const { addToCart } = useContext(AuthContext);

    const userToken = localStorage.getItem('token');

    const viewCart = () => {
        axios.get(`http://localhost:2000/api/cart/get-cart`, {
            headers: {
                'authorization': userToken
            }
        }).then((response) => {
            setCartData(response.data.product);
        }).catch((error) => {
            console.log(error.response);
        });
    };

    useEffect(() => {
        viewCart();
    }, []);

    const increase = async (id) => {
        const payload = {
            productId: id,
            symbol: "+",
        };
        const response = await addToCart(payload);
        if (response.data.success) await viewCart();
    };

    const decrease = async (id) => {
        const payload = {
            productId: id,
            symbol: "-",
        };
        const response = await addToCart(payload);
        if (response.data.success) await viewCart();
    };

    const handlePayment = () => {
        setNextPage(true);
    };

    const totalCount = cartData.reduce((total, item) => {
        const price = item.productId?.price || 0;
        return total + (item.quantity * price);
    }, 0);

    const totalQuantity = cartData.reduce((total, item) => {
        return total + (item.quantity || 0);
    }, 0);


    const DeleteCart = async (id) => {
        try {
            axios.post(`http://localhost:2000/api/cart/delete-cart?_id=${id}`).then(async (response) => {
                console.log(response);
                toast.success(response.data.message, {
                    position: "top-center",
                    autoClose: 4000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "light",
                    transition: Bounce,
                })
                await viewCart()

                // alert('Changed product status=>>>>');
                //  await fetchProductData()

            }).catch((error) => {
                toast.success(error.message, {
                    position: "top-center",
                    autoClose: 4000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "light",
                    transition: Bounce,
                })

            })
        } catch (error) {
            toast.success(error.message, {
                position: "top-center",
                autoClose: 4000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "light",
                transition: Bounce,
            });

        }
    }


    return nextPage ? (
        <Payment setNextPage={setNextPage} totalPrice={totalCount} />
    ) : (
        <div className="container mt-5 mb-5">
            <div className="d-flex justify-content-center row">
                <div className="col-md-8">
                    <div className="p-2">
                        <h4>Shopping Cart</h4>
                        <div className="d-flex flex-row align-items-center pull-right">
                            <span className="mr-1">Sort by:</span>
                            <span className="mr-1 font-weight-bold">Price</span>
                            <i className="fa fa-angle-down"></i>
                        </div>
                    </div>

                    <Table striped bordered hover>
                        <thead>
                            <tr>
                                <th style={{ textAlign: "center" }}>Image</th>
                                <th>Name</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Total</th>
                                <th>Remove</th>
                            </tr>
                        </thead>
                    </Table>

                    {cartData.map((item, index) => (
                        <div key={index} className="d-flex flex-row justify-content-between align-items-center p-2 bg-white mt-4 px-3 rounded">
                            <div className="mr-1">
                                {item.productId?.image ? (
                                    <img className="rounded" src={`http://localhost:2000/uploads/${item.productId.image}`} width="70" alt="Product" />
                                ) : (
                                    <span>No Image</span>
                                )}
                            </div>
                            <div className="d-flex flex-column align-items-center product-details">
                                <span className="font-weight-bold">{item.productId?.product_name}</span>
                                <div className="d-flex flex-row product-desc">
                                    <div className="size mr-1"><span className="text-grey">Size:</span><span className="font-weight-bold">&nbsp;M</span></div>
                                    <div className="color"><span className="text-grey">Color:</span><span className="font-weight-bold">&nbsp;Grey</span></div>
                                </div>
                            </div>
                            <div className="d-flex flex-row align-items-center qty">
                                <FiMinus onClick={() => decrease(item.productId?._id)} style={{ marginRight: "5px", color: "red", cursor: "pointer" }} />
                                <h5 style={{ color: "black" }} className="text-grey mt-1 mr-1 ml-1">{item.quantity}</h5>
                                <FaPlus onClick={() => increase(item.productId?._id)} style={{ marginLeft: "5px", color: "green", cursor: "pointer" }} />
                            </div>
                            <div><h5 className="text-grey">{item.productId?.price}</h5></div>
                            <div><h5 className="text-grey">{item.quantity * item.productId?.price}</h5></div>
                            <div className="d-flex align-items-center">
                                <FaRegTrashAlt onClick={() => DeleteCart(item._id)} style={{ color: "red", cursor: "pointer" }} />
                            </div>
                        </div>
                    ))}

                    <div className="d-flex flex-row align-items-center mt-3 p-2 bg-white rounded">
                        <input type="text" className="form-control border-0 gift-card" placeholder="Total Amount" readOnly />
                        <span style={{ marginRight: '100px' }}>{totalCount} Rs</span>
                    </div>
                    <div className="d-flex flex-row align-items-center mt-3 p-2 bg-white rounded">
                        <button className="btn btn-warning btn-block btn-lg ml-2 pay-button" type="button" onClick={handlePayment}>
                            Proceed to Pay
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddCart;
