import { useEffect, useState } from 'react'
import { apiUrl } from '../../helpers/Helpers'
import { ReviewsProps } from '../../helpers/Props'
import { deleteNotify, frCustomeErrorNotify, formatDate, successNotify } from '@mbs-dev/react-helpers'
import { Loading } from '../../components/Loading/Loading'
import { Pagination } from '@mui/material'
import { HiOutlineRefresh } from 'react-icons/hi'
import { KTSVG } from '../../../_metronic/helpers'
import useApiRequest from '@mbs-dev/api-request'
import axios from 'axios'

const ReviewsList: React.FC = () => {
  const { apiRequest } = useApiRequest()
  const [reviews, setReviews] = useState<ReviewsProps[]>([])
  const [isFilterLoading, setIsFilterLoading] = useState(false)
  const [isFilter, setIsFilter] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [filterCurrentPage, setFilterCurrentPage] = useState(1)
  const [filterTotalPages, setFilterTotalPages] = useState(1)
  const [inputFilter, setInputFilter] = useState(false)
  const [fullName, setFullName] = useState('')
  const [productTitle, setProductTitle] = useState('')
  const [packTitle, setPackTitle] = useState('')
  const [status, setStatus] = useState<null | string>(null)

  const fetchData = async () => {
    try {
      const response = await axios.get(`${apiUrl}/reviews.jsonld`, {
        params: {
          page: currentPage,
          itemsPerPage: 10
        },
        headers: {
          Accept: 'application/ld+json'
        }
      })

      setReviews(response.data['hydra:member'])
      setTotalItems(response.data['hydra:totalItems'])
      setTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))

    } catch {
      frCustomeErrorNotify()
    }
  }

  const filterData = async () => {
    setIsFilter(true)
    setIsFilterLoading(true)

    try {

      const params: Record<string, any> = {
        'user.fullName': fullName || '',
        page: filterCurrentPage,
        itemsPerPage: 10
      }

      if (productTitle !== '') {
        params['product.title'] = productTitle
      }
      if (packTitle !== '') {
        params['pack.title'] = packTitle
      }
      if (status !== '') {
        params.status = status
      }
      if (status !== '') {
        params.status = status
      }

      const response = await axios.get(`${apiUrl}/reviews.jsonld`, {
        params: params,
        headers: {
          Accept: 'application/ld+json'
        }
      })

      if (response.status === 200) {
        setIsFilterLoading(false)
        setReviews(response.data['hydra:member'])
        setFilterTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))
      } else {
        frCustomeErrorNotify()
        setIsFilterLoading(false)
      }
    } catch {
      frCustomeErrorNotify()
      setIsFilterLoading(false)
    }
  }

  const DeleteReview = async (reviewId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/reviews/${reviewId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        deleteNotify('Avi')
        fetchData()
      }


    } catch {
      frCustomeErrorNotify()
    }
  }

  const changeReviewStatus = async (reviewId: number, status: string) => {
    try {
      const data = { status: status }

      const response = await apiRequest({
        route: `${apiUrl}/reviews/${reviewId}`,
        method: 'PUT',
        headers: {
          "Content-Type": "application/json"
        },
        data: data
      })

      if (response.status === 200) {
        if (status === 'accepted') {
          fetchData()
          successNotify("Avi bien publié")
        }
        if (status === 'refused') {
          fetchData()
          successNotify("Avi bien refusé")
        }
      }

    } catch {
      frCustomeErrorNotify()
    }
  }

  const handlePageChange = (event: any, value: any) => {
    setCurrentPage(value)
  }

  const handleFilterPageChange = (event: any, value: any) => {
    setFilterCurrentPage(value)
  }

  const resetFilter = () => {
    setStatus(null)
    setFullName('')
    setProductTitle('')
    setPackTitle('')
    setIsFilter(false)
    setInputFilter(false)
    setCurrentPage(1)
    setFilterCurrentPage(1)
    fetchData()
  }

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    fetchData()
  }, [currentPage, totalItems])

  useEffect(() => {
    if (isFilter) {
      filterData()
    }
  }, [filterCurrentPage])

  useEffect(() => {
    if (status !== null || fullName !== '' || productTitle !== '' || packTitle !== '') {
      setInputFilter(true)
    }
  }, [status, fullName, productTitle, packTitle])


  return (
    <>
      {/* Start Filter Card */}
      <div className={`card mb-4 py-5`}>

        <div className='card-body py-3'>
          <div className="container">
            <div className="row justify-content-start align-items-center">

              {/* Start Client Name */}
              <div className="col-md-6 col-lg-6 col-xl-3 col-12">
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                  Nom de client
                </label>
                <input className="form-control " type="search" aria-label="Search" placeholder='Nom de Client' value={fullName} onChange={(e) => setFullName(e.target.value)} />

              </div>
              {/* End Client Name */}

              {/* Start Product title */}
              <div className="col-md-6 col-lg-6 col-xl-3 col-12">
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                  Nom de produit
                </label>
                <input
                  className="form-control "
                  type="search"
                  aria-label="Search"
                  placeholder='Nom de produit'
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)}
                  disabled={packTitle !== ''} />

              </div>
              {/* End Product title */}

              {/* Start Pack title */}
              <div className="col-md-6 col-lg-6 col-xl-3 col-12">
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                  Nom de pack
                </label>
                <input
                  className="form-control "
                  type="search"
                  aria-label="Search"
                  placeholder='Nom de pack'
                  value={packTitle}
                  onChange={(e) => setPackTitle(e.target.value)}
                  disabled={productTitle !== ''} />

              </div>
              {/* End Pack title */}


              {/* Start Status */}
              <div className="col-md-6 col-lg-6 col-xl-4 col-12">
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                  Statut de l'avis
                </label>
                <div className='form-check form-check-custom form-check-solid form-check-info'>


                  {/* Pending */}

                  <input
                    type='checkbox'
                    name='status'
                    id='pending'
                    className='form-check-input ms-4 scale-1'
                    checked={status === 'pending'}
                    onChange={() => setStatus('pending')}
                    value={'pending'}
                  />
                  <label htmlFor='pending' className='ms-3 col-form-label fw-bold fs-5'>
                    En attente
                  </label>


                  {/* Validate */}

                  <input
                    type='checkbox'
                    name='status'
                    id='accepted'
                    className='form-check-input scale-1 ms-3'
                    checked={status === 'accepted'}
                    onChange={() => setStatus('accepted')}
                    value={'accepted'}
                  />
                  <label htmlFor='accepted' className='ms-3 col-form-label fw-bold fs-5'>
                    Publié
                  </label>


                  {/* Annuler */}

                  <input
                    type='checkbox'
                    name='status'
                    id='refused'
                    className='form-check-input ms-4 scale-1'
                    checked={status === 'refused'}
                    onChange={() => setStatus('refused')}
                    value={'refused'}
                  />
                  <label htmlFor='refused' className='ms-3 col-form-label fw-bold fs-5'>
                    Refusé
                  </label>

                </div>
              </div>
              {/* End Status */}

              {/* Start Reset Filter */}
              <div className="reset-filter ">
                <div className="ico" onClick={resetFilter}>
                  <HiOutlineRefresh className='filter-icon sshadow' />
                </div>
              </div>
              {/* End Reset Filter */}

            </div>

            <div className="row">
              {/* Start Apply Filter */}
              <div className="col-md-6 col-lg-6 col-xl-2 col-12">
                {
                  !isFilterLoading ?
                    <>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                      </label>
                      <button className='btn btn-light-primary me-3 fw-bold' onClick={filterData} disabled={!inputFilter} >
                        <KTSVG path='/media/icons/duotune/general/gen031.svg' className='svg-icon-2' />
                        Filtrer
                      </button>

                    </>

                    :
                    <Loading />
                }
              </div>
              {/* End Apply Filter */}

            </div>
          </div>
        </div>

      </div>
      {/* End Filter Card */}

      <div className={`card`}>
        <div className='card-header border-0 pt-5'>
          <h3 className='card-title align-items-start flex-column'>
            <span className='card-label fw-bold fs-3 mb-1'>Liste Des Avis</span>
          </h3>
        </div>
        <div className='card-body py-3'>
          <div className='table-responsive'>
            <table className='table align-middle gs-0 gy-4'>
              <thead>
                <tr className='fw-bold text-muted bg-light'>
                  <th className='ps-4 min-w-125px rounded-start'>Client</th>
                  <th className='ps-4 min-w-125px'>Produit / Pack</th>
                  <th className='min-w-200px'>Message</th>
                  <th className='min-w-100px'>Date Ajoute</th>
                  <th className='min-w-100px'>Status</th>
                  <th className='min-w-250px text-center rounded-end pe-5'>Action</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((item) => {
                  return (
                    <tr key={item.id}>
                      <td>
                        <span className='text-dark  text-primary d-block mb-1 fs-6'>
                          {`${item.user.firstName} ${item.user.lastName}`}
                        </span>
                      </td>

                      <td>
                        <span className='text-dark  text-primary d-block mb-1 fs-6'>
                          {item.product ? item.product?.title : item.pack?.title}
                        </span>
                      </td>
                      <td>
                        <span className='text-dark  text-primary d-block mb-1 fs-6'>
                          {item.message}
                        </span>
                      </td>
                      <td>
                        <span className='text-dark  text-primary d-block mb-1 fs-6'>
                          {formatDate(item.createdAt)}
                        </span>
                      </td>
                      <td>
                        <span className='text-dark  text-primary d-block mb-1 fs-6'>
                          {item.status === 'pending' ?
                            <span className='badge badge-light-primary fs-6 px-4'>
                              En attente
                            </span>
                            :
                            item.status === 'refused' ?
                              <span className='badge badge-light-danger fs-6 px-4'>
                                Refusé
                              </span>
                              :
                              <span className='badge badge-light-success fs-6 px-4'>
                                Publié
                              </span>

                          }
                        </span>
                      </td>
                      <td className='text-end'>
                        <button onClick={() => changeReviewStatus(item.id, 'accepted')} className='btn btn-success btn-sm me-3 fw-bold'>
                          Accepter
                        </button>
                        <button onClick={() => changeReviewStatus(item.id, 'refused')} className='btn btn-warning btn-sm me-3 fw-bold'>
                          Refuser
                        </button>
                        <button onClick={() => DeleteReview(item.id)} className='btn btn-icon btn-light-danger btn-sm'>
                          <i className='bi bi-trash-fill fs-4'></i>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {isFilter ?
          <Pagination
            count={filterTotalPages}
            page={filterCurrentPage}
            color='primary'
            onChange={handleFilterPageChange}
            className='d-flex justify-content-center'
          />
          :
          <Pagination
            count={totalPages}
            page={currentPage}
            color='primary'
            onChange={handlePageChange}
            className='d-flex justify-content-center'
          />
        }
      </div>


    </>
  )
}

export default ReviewsList